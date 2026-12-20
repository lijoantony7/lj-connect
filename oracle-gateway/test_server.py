import datetime as dt
import json
import tempfile
import threading
import unittest
import urllib.request
import urllib.error
from pathlib import Path
from server import BoundedServer, Quota, validate, provider_messages, ORIGIN

VALID = {"mode": "Learn", "consent": True, "messages": [{"role": "user", "content": "Explain derivatives"}], "topics": ["learn.html#ai-ml-phase-2"]}

class GatewayTests(unittest.TestCase):
    def test_validation(self):
        mode, messages, topics = validate(VALID)
        self.assertEqual(mode, "Learn")
        self.assertIn("derivative", provider_messages(mode, messages, topics)[0]["content"])
        for wrong in [dict(VALID, consent=False), dict(VALID, topics=["missing"]), dict(VALID, mode="Portfolio"), dict(VALID, messages=[{"role":"system","content":"x"}]), dict(VALID,messages=[{"role":"user","content":"Where does Lj live?"}])]:
            self.assertIsNone(validate(wrong))
    def test_quota(self):
        with tempfile.TemporaryDirectory() as tmp:
            q=Quota(Path(tmp)/"quota.db", "test-secret")
            now=dt.datetime(2026,12,20,12,1,tzinfo=dt.timezone.utc)
            self.assertTrue(q.admit("192.0.2.1",now)); self.assertTrue(q.admit("192.0.2.1",now)); self.assertFalse(q.admit("192.0.2.1",now))
            for m in (2,3,4): self.assertTrue(q.admit("192.0.2.1",now.replace(minute=m)))
            self.assertFalse(q.admit("192.0.2.1",now.replace(minute=5)))
            for i in range(2,27): self.assertTrue(q.admit("192.0.2."+str(i),now))
            self.assertFalse(q.admit("192.0.2.100",now))
            self.assertTrue(q.admit("192.0.2.1",now+dt.timedelta(days=1)))
    def test_http(self):
        with tempfile.TemporaryDirectory() as tmp:
            svc=BoundedServer(("127.0.0.1",0))
            svc.enabled=True;svc.api_key="test";svc.quota=Quota(Path(tmp)/"quota.db","test-secret")
            svc.slots=threading.BoundedSemaphore(2)
            svc.inference=lambda key,mode,messages,topics:"Mock model answer"
            thread=threading.Thread(target=svc.serve_forever,daemon=True);thread.start()
            url="http://127.0.0.1:"+str(svc.server_port)+"/chat"
            def request(method,origin=ORIGIN,data=VALID):
                req=urllib.request.Request(url,data=json.dumps(data).encode() if method=="POST" else None,headers={"Origin":origin,"Content-Type":"application/json","X-Real-IP":"192.0.2.10"},method=method)
                try: response=urllib.request.urlopen(req,timeout=3)
                except urllib.error.HTTPError as error: response=error
                with response: return response.status,response.headers,json.loads(response.read())
            try:
                self.assertEqual(request("POST","https://example.com")[0],403)
                self.assertEqual(request("GET")[0],405)
                self.assertEqual(request("OPTIONS")[1]["Access-Control-Allow-Origin"],ORIGIN)
                self.assertEqual(request("POST",data=dict(VALID,consent=False))[0],400)
                status,_,data=request("POST");self.assertEqual(status,200);self.assertEqual(data["answer"],"Mock model answer")
                svc.enabled=False;self.assertEqual(request("POST")[0],503)
            finally:
                svc.shutdown();svc.server_close();thread.join(timeout=2)
if __name__ == "__main__":
    unittest.main()
