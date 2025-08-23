## File: evaluate.py

import os
import time

# Import the main function from your agent script and give it a clearer name
from erisa_agent import main as run_agent_on_case

# --- Configuration ---
CASE_FILES_DIR = os.path.join('data', 'processed', 'case_files')

# --- THE CHANGE: Define exactly which cases you want to run ---
CASES_TO_RUN = [
    "case_006",
    "case_007",
    "case_008",
    "case_009",
    "case_010",
    "case_001"
]


def run_evaluation():
    """
    Runs the ERISA agent on a predefined list of cases.
    """
    print("--- 🧪 Starting Targeted Evaluation Suite 🧪 ---")
    
    if not os.path.exists(CASE_FILES_DIR):
        print(f"❌ Error: Case files directory not found at '{CASE_FILES_DIR}'")
        return

    print(f"Processing {len(CASES_TO_RUN)} specified cases: {CASES_TO_RUN}")
    
    start_time = time.time()

    for case_id in CASES_TO_RUN:
        # Verify that the specified case folder actually exists
        case_path = os.path.join(CASE_FILES_DIR, case_id)
        if not os.path.isdir(case_path):
            print(f"--- ⚠️  Skipping Test for {case_id}: Directory not found. ---")
            print("-" * 50)
            continue

        try:
            # Call the main function from erisa_agent.py for the specific case
            run_agent_on_case(case_id)
            print(f"--- ✅ Completed Test for {case_id} ---")
        except Exception as e:
            # This ensures that if one case fails, the whole suite doesn't stop
            print(f"--- ❌ Failed Test for {case_id}: {e} ---")
        print("-" * 50)

    end_time = time.time()
    print(f"\n--- 🎉 Evaluation Suite Finished ---")
    print(f"Total time taken: {end_time - start_time:.2f} seconds")

if __name__ == "__main__":
    run_evaluation()