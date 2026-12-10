# Oral examination procedure

1. The student logs in to Zoom and is placed in the waiting room.
2. The teacher admits the correct student for the next slot. In a separate terminal, run `scripts/oral.mjs <acronym>`: it shows name and personnummer (for step 3) and opens the PR, reflections, deployed page and SpeedGrader.
3. The student shows ID.
4. The student starts sharing their screen.
5. The student presents the requirements one by one.
6. The teacher asks questions to clarify and examine the student's understanding. Running `/oral <acronym>` in opencode (model `azure/gpt-5.4`) gives suggested questions based on the student's code.
7. The student leaves the meeting and the teacher grades.

Note: `/oral <acronym>` masks the personnummer and does not open tabs, so it is safe to run alongside the terminal command above.
