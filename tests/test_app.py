import os
import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from app import app, answer, knowledge, quote_total

class SupportTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)
        self.env = patch.dict(os.environ, {"ENABLE_LIVE_MODEL":"0"})
        self.env.start()

    def tearDown(self):
        self.env.stop()

    def test_ui_served(self):
        page = self.client.get("/")
        self.assertEqual(page.status_code, 200)
        self.assertIn("Support assistant", page.text)
        self.assertEqual(self.client.get("/app.js").status_code, 200)

    def test_health(self):
        self.assertEqual(self.client.get("/api/health").json()["mode"],"retrieval")

    def test_supported_answer_citations(self):
        result = self.client.post("/api/chat",json={"message":"What services do you offer?"}).json()
        self.assertIn("Refresh",result["text"])
        self.assertEqual(result["sources"][0]["id"],"svc-01")
        self.assertFalse(result["escalated"])
        self.assertEqual(result["mode"],"retrieval")

    def test_unknown_escalates(self):
        result = answer("Who won the world cup?")
        self.assertTrue(result["escalated"])
        self.assertEqual(result["sources"],[])

    def test_refund_escalates(self):
        result = answer("I want a refund for damage")
        self.assertTrue(result["escalated"])
        self.assertEqual(result["sources"][0]["id"],"pol-01")
        self.assertIn("No person",result["text"])

    def test_optional_provider_fallback(self):
        with patch.dict(os.environ,{"ENABLE_LIVE_MODEL":"1","OPENAI_API_KEY":"test"}), patch("app.urlopen",side_effect=TimeoutError):
            result = answer("What does a refresh service include?")
            self.assertEqual(result["mode"],"retrieval")

    def test_quote_calculation(self):
        result = self.client.post("/api/quote",json={"package":"restore","vehicle":"suv","addons":["pet hair"]})
        self.assertEqual(result.json()["estimate"],215)
        self.assertFalse(result.json()["confirmed"])

    def test_duplicate_addon(self):
        result = self.client.post("/api/quote",json={"package":"restore","vehicle":"suv","addons":["pet hair","pet hair"]})
        self.assertEqual(result.status_code,422)

    def test_invalid_inputs(self):
        for message in ("", " ", "a"*1201):
            self.assertEqual(self.client.post("/api/chat",json={"message":message}).status_code,422)
        self.assertEqual(self.client.post("/api/quote",json={"package":"bogus","vehicle":"suv"}).status_code,422)

    def test_knowledge(self):
        self.assertEqual(len(self.client.get("/api/knowledge").json()["articles"]),6)
        self.assertEqual(quote_total(knowledge(),"signature","truck",[]),325)

if __name__ == "__main__":
    unittest.main()
