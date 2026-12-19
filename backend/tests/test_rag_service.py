import unittest
from types import SimpleNamespace
from unittest.mock import Mock, patch

import rag_service


class RagServiceTests(unittest.TestCase):
    def test_retrieval_ranks_matching_document(self):
        results = rag_service.retrieve_documents("Which model handles ticket triage?")

        self.assertTrue(results)
        self.assertEqual(results[0]["id"], "provider-cascade")

    def test_retrieval_returns_no_matches_for_unrelated_query(self):
        results = rag_service.retrieve_documents("quantum entanglement telescope")

        self.assertEqual(results, [])

    def test_answer_uses_retrieved_context_and_returns_sources(self):
        create_completion = Mock(
            return_value=SimpleNamespace(
                choices=[
                    SimpleNamespace(
                        message=SimpleNamespace(content="Groq-hosted Qwen is primary. [1]")
                    )
                ]
            )
        )
        fake_client = SimpleNamespace(
            chat=SimpleNamespace(
                completions=SimpleNamespace(
                    create=create_completion
                )
            )
        )
        matches = rag_service.retrieve_documents("Which model handles ticket triage?")

        with patch.object(rag_service, "_get_groq_client", return_value=(fake_client, "test-model")):
            result = rag_service.answer_document_question(
                "Which model handles ticket triage?"
            )

        self.assertEqual(result["provider"], "groq")
        self.assertEqual(result["model"], "test-model")
        self.assertEqual(result["answer"], "Groq-hosted Qwen is primary. [1]")
        self.assertEqual(result["sources"][0]["id"], matches[0]["id"])
        self.assertIn(
            "Ticket triage uses Groq-hosted Qwen",
            create_completion.call_args.kwargs["messages"][1]["content"],
        )

    def test_no_match_does_not_call_the_llm(self):
        with patch.object(rag_service, "_get_groq_client") as get_client:
            result = rag_service.answer_document_question(
                "quantum entanglement telescope"
            )

        get_client.assert_not_called()
        self.assertEqual(result["sources"], [])
        self.assertEqual(result["provider"], "none")


if __name__ == "__main__":
    unittest.main()
