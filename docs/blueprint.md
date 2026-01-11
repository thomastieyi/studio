# **App Name**: Rank Estimator

## Core Features:

- Score Input: Allow users to input the exam's maximum score, average score, total number of students, the highest score achieved, and their own score.
- Distribution Selection: Allow users to choose the distribution model: normal distribution, skewed normal distribution, or extreme value distribution.
- Rank Estimation: Estimate the user's rank based on the selected distribution model and input scores.
- Calibration Tool: Enable a manual calibration tool where users can input a known score and its corresponding approximate rank to refine the distribution parameters and improve rank estimation accuracy.
- AI-Powered Model Suggestion: Uses AI to suggest which distribution model is most likely to accurately model the exam distribution. The AI will operate as a tool by assessing the input data to suggest an optimal distribution. If there is substantial clustering of scores it will assess that this would suggest skew, or perhaps the extreme distribution if the model assesses many outlying low scores.
- Rank Visualization: Visualize the estimated score distribution and the user's approximate position in the distribution. Optionally, provide a confidence interval for the estimated rank, based on simulations.

## Style Guidelines:

- Primary color: Light blue (#ADD8E6), suggesting clarity and calmness associated with assessment and understanding.
- Background color: Very pale blue (#F0F8FF) for a clean and unobtrusive backdrop, making the inputs and outputs stand out.
- Accent color: Soft green (#90EE90) to highlight the estimated rank and convey accuracy.
- Font pairing: 'Inter' (sans-serif) for both body and headline. Sans-serif will provide clarity.
- Use simple and clear icons for distribution types and calibration options.
- A clean and intuitive layout with input fields at the top, distribution selection in the middle, and rank estimation displayed prominently at the bottom.
- Subtle animations for displaying results and confidence intervals to enhance user engagement without being distracting.