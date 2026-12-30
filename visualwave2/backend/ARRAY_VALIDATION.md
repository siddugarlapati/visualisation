# Array inputs

Integer arrays accept `[2,7], target=9` or `2,7 target=9`. Signed integers and whitespace are supported. Unmatched brackets, trailing text, empty elements, and values or lengths outside the configured bounds produce validation errors. The resolver's existing fallback to generated input remains unchanged; callers should display the errors and identify auto-generated examples clearly.

From this directory, with Python and Pydantic installed: `python -m unittest -v test_array_input`. These tests use synthetic input without any provider, network, database, or code execution subsystem. They do not certify the full visualizer, LLM-generated animation, runtime code execution, or deployment. Do not treat the application as production-ready based on these tests.
