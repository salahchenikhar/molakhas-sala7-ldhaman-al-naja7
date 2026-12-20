import type { LessonData } from '../types/ml';

export const LESSONS_PART_1: LessonData[] = [
  {
    id: 1,
    slug: 'ai-and-intelligent-agents',
    day: 1,
    estimatedMinutes: 25,
    difficulty: 'Easy',
    title: 'Artificial Intelligence and Intelligent Agents',
    shortTitle: 'AI & Intelligent Agents',
    visualId: 'agents',
    visualPrompt:
      'Toggle dirt and obstacles on the floor, switch between Simple Reflex, Model-Based, and Goal-Based agents, then press Play or Step to watch percepts become actions.',
    plainLanguage: [
      'An intelligent agent is anything that senses its environment (percept), decides what to do, and acts via actuators to maximize a performance score.',
      'To design any AI cleanly, describe it with PEAS: Performance measure, Environment, Actuators, and Sensors.',
      'Simple reflex agents react only to right now. Model-based agents remember past states. Goal-based agents plan ahead toward a target.',
    ],
    concreteExample: {
      title: 'Robot Vacuum in a 5×4 Room',
      body: 'If a Simple Reflex robot sees clean floor, it might loop blindly between two clean tiles. A Model-Based robot tracks visited tiles, while a Goal-Based robot actively heads straight to the nearest uncleaned dirty tile.',
    },
    whyItMatters:
      'Every ML system you build later sits inside an agent loop: observe data → decide/predict → take action → measure score.',
    formulas: [
      {
        label: 'Agent Function',
        expression: 'a = f(P*)',
        symbols: [
          { symbol: 'P*', meaning: 'Percept sequence seen so far' },
          { symbol: 'f', meaning: 'Mapping from percepts to action (the brain)' },
          { symbol: 'a', meaning: 'Chosen action sent to actuators' },
        ],
      },
    ],
    csBridge:
      'Think of an agent like an infinite event loop: `while True: percept = sense(); state = update(state, percept); act(decide(state))`.',
    firstTerms: ['percept', 'PEAS'],
    examTips: [
      'Always be ready to write the 4 PEAS items for an unfamiliar scenario (e.g., self-driving car or chess bot).',
      'Watch for partially observable vs. fully observable environments—partial observability forces the agent to keep internal memory.',
    ],
    quiz: [
      {
        id: 'l1-q1',
        lessonId: 1,
        type: 'mcq',
        prompt: 'In the PEAS framework for a spam filter, which item is the Performance measure?',
        options: [
          'The incoming raw email text and headers',
          'Moving a message to the Spam folder or Inbox',
          'High accuracy catching spam without flagging real emails',
          'The user’s email server and inbox database',
        ],
        correctIndex: 2,
        explanation:
          'Performance measures how well the agent succeeds. Incoming email text is the Sensor input, moving messages is the Actuator, and the inbox/server is the Environment.',
      },
      {
        id: 'l1-q2',
        lessonId: 1,
        type: 'mcq',
        prompt: 'Which agent type fails or loops most easily in a partially observable environment?',
        options: [
          'Simple reflex agent',
          'Model-based reflex agent',
          'Goal-based agent',
          'Utility-based agent',
        ],
        correctIndex: 0,
        explanation:
          'A simple reflex agent only looks at the current percept with zero memory of previous states, so it easily repeats the same move when it cannot see everything at once.',
      },
      {
        id: 'l1-q3',
        lessonId: 1,
        type: 'short',
        prompt: 'Name what each letter of PEAS stands for.',
        hint: 'Four words starting with P, E, A, S.',
        conceptGroups: [['performance'], ['environment'], ['actuator'], ['sensor']],
        minGroups: 4,
        sampleAnswer: 'Performance measure, Environment, Actuators, Sensors.',
        explanation:
          'PEAS defines the task environment: Performance (success metric), Environment (world), Actuators (how it acts), and Sensors (how it perceives).',
      },
      {
        id: 'l1-q4',
        lessonId: 1,
        type: 'short',
        prompt: 'In one sentence, what is the main difference between a simple reflex agent and a model-based agent?',
        hint: 'Think about memory of the past.',
        conceptGroups: [
          ['memory', 'internal state', 'history', 'past', 'remember', 'track'],
          ['current', 'only now', 'present', 'stateless', 'no memory', 'reflex'],
        ],
        minGroups: 2,
        sampleAnswer:
          'A simple reflex agent reacts only to the current percept, while a model-based agent keeps an internal state (memory) of past percepts.',
        explanation:
          'Maintaining internal state lets a model-based agent handle parts of the world it cannot currently sense.',
      },
    ],
  },
  {
    id: 2,
    slug: 'core-idea-behind-ml',
    day: 1,
    estimatedMinutes: 25,
    difficulty: 'Easy',
    title: 'The Core Idea Behind Machine Learning',
    shortTitle: 'Core Idea of ML',
    visualId: 'ml-core',
    visualPrompt:
      'Switch between Hard-Coded Rules and Learned Model, then drag Model Complexity (1 to 9) and Noise to watch Training Error vs. Test Error split apart (overfitting).',
    plainLanguage: [
      'Classical programming takes Rules + Data → Answers. Machine Learning flips it: Data + Answers → Learned Rules (a model).',
      'Inputs are called features (x), and the answer we want is the label (y). In supervised learning we have labels; in unsupervised learning we only have x.',
      'We always hold out a separate test set to catch overfitting (memorizing noise instead of learning the real pattern) vs. underfitting (too simple).',
    ],
    concreteExample: {
      title: 'Spam Detection Without 10,000 if/else Rules',
      body: 'Hard-coding `if "free" in email` breaks instantly when spammers write `"fr3e"`. With ML, you feed labeled spam/ham emails and let the model discover predictive patterns—then score it on unseen test emails.',
    },
    whyItMatters:
      'Train/test split and the underfit/overfit balance show up in every single algorithm and exam question from here to neural networks.',
    formulas: [
      {
        label: 'Generalization Goal',
        expression: 'min E_test[ error(f(x), y) ]',
        symbols: [
          { symbol: 'x', meaning: 'Input features (table columns)' },
          { symbol: 'y', meaning: 'True label (target answer)' },
          { symbol: 'f(x)', meaning: 'Learned model prediction (ŷ)' },
        ],
      },
    ],
    csBridge:
      'Overfitting is like hard-coding exact assert values from your sample unit tests—100% pass locally, crash in production.',
    firstTerms: ['feature', 'label', 'overfitting', 'underfitting', 'hyperparameter'],
    examTips: [
      'Low training error + high test error = overfitting (high variance).',
      'High training error + high test error = underfitting (high bias).',
    ],
    quiz: [
      {
        id: 'l2-q1',
        lessonId: 2,
        type: 'mcq',
        prompt: 'What is the core difference between traditional programming and Machine Learning?',
        options: [
          'ML runs without using a CPU or memory',
          'ML learns the rules/model from data and expected answers instead of hand-coding them',
          'ML replaces SQL databases with random arrays',
          'Traditional programming always achieves higher accuracy on images',
        ],
        correctIndex: 1,
        explanation:
          'Traditional programming needs human-written rules + data to output answers. ML infers the rule mapping from data + answers.',
      },
      {
        id: 'l2-q2',
        lessonId: 2,
        type: 'mcq',
        prompt: 'A model scores 99% accuracy on training data but only 61% on unseen test data. What is happening?',
        options: ['Underfitting', 'Overfitting', 'Feature scaling', 'Data leakage'],
        correctIndex: 1,
        explanation:
          'A huge gap where training error is tiny and test error is large is the classic signature of overfitting—the model memorized noise.',
      },
      {
        id: 'l2-q3',
        lessonId: 2,
        type: 'mcq',
        prompt: 'Which task is an example of unsupervised learning?',
        options: [
          'Predicting house price from square footage',
          'Classifying X-ray scans as healthy or fractured',
          'Grouping unlabeled shoppers into natural behavior clusters',
          'Predicting whether an email is spam using labeled examples',
        ],
        correctIndex: 2,
        explanation:
          'Unsupervised learning works on data with NO target labels (y), discovering hidden structure or clusters.',
      },
      {
        id: 'l2-q4',
        lessonId: 2,
        type: 'short',
        prompt: 'Why must we split data into a training set and a separate test set?',
        hint: 'Think about unseen data and memorization.',
        conceptGroups: [
          ['unseen', 'new data', 'generaliz', 'real world'],
          ['overfit', 'memoriz', 'evaluate', 'honest', 'true performance', 'measure'],
        ],
        minGroups: 2,
        sampleAnswer:
          'To measure how well the model generalizes to unseen data and detect if it is overfitting (memorizing) the training set.',
        explanation:
          'Testing on training data hides memorization; a held-out test set simulates real-world unseen inputs.',
      },
    ],
  },
  {
    id: 3,
    slug: 'linear-regression',
    day: 1,
    estimatedMinutes: 35,
    difficulty: 'Easy-Med',
    title: 'Linear Regression',
    shortTitle: 'Linear Regression',
    visualId: 'linear-regression',
    visualPrompt:
      'Drag the slope (w) and intercept (b) sliders, click the chart to add points, and watch the red error squares and MSE change live. Try Snap to Best Fit.',
    plainLanguage: [
      'Linear regression fits a single straight line ŷ = w·x + b through numerical data to predict a continuous value.',
      'Each vertical gap between a real point and the line is called a residual (y − ŷ).',
      'We score the whole line with Mean Squared Error (MSE): square every residual so negatives do not cancel out and big misses hurt more, then average them.',
    ],
    concreteExample: {
      title: 'Exam Score from Hours Studied',
      body: 'If the best-fit line is Score = 7.2 · Hours + 38, studying 5 hours predicts 74 points. A student who studied 5 hours and got 80 has a residual of +6 (squared error 36).',
    },
    whyItMatters:
      'Simple linear regression introduces weights, bias, predictions, and loss functions—the exact vocabulary used by deep neural networks.',
    formulas: [
      {
        label: 'Line Model',
        expression: 'ŷ = w·x + b',
        symbols: [
          { symbol: 'w', meaning: 'Slope / weight: change in ŷ per +1 unit of x' },
          { symbol: 'b', meaning: 'Intercept / bias: predicted ŷ when x = 0' },
          { symbol: 'ŷ', meaning: 'Predicted value' },
        ],
      },
      {
        label: 'Mean Squared Error',
        expression: 'MSE = (1/n) Σ (yᵢ − ŷᵢ)²',
        symbols: [
          { symbol: 'n', meaning: 'Number of data points' },
          { symbol: 'yᵢ − ŷᵢ', meaning: 'Residual (error) for point i' },
        ],
      },
    ],
    csBridge:
      'Think of `predict(x)` as a 1-line function returning `w * x + b`, and MSE as a `reduce()` average of squared diffs.',
    firstTerms: ['residual', 'MSE'],
    examTips: [
      'Squaring residuals accomplishes two things: cancels negative signs and makes the loss function smooth (differentiable) for optimization.',
      'An outlier point far from the line pulls an MSE best-fit line strongly toward it because its error is squared.',
    ],
    quiz: [
      {
        id: 'l3-q1',
        lessonId: 3,
        type: 'mcq',
        prompt: 'If actual y = 12 and predicted ŷ = 9 for one point, what is its residual and squared error?',
        options: [
          'Residual = −3, Squared error = −9',
          'Residual = 3, Squared error = 9',
          'Residual = 21, Squared error = 441',
          'Residual = 3, Squared error = 6',
        ],
        correctIndex: 1,
        explanation:
          'Residual = y − ŷ = 12 − 9 = 3. Squaring it gives 3² = 9.',
      },
      {
        id: 'l3-q2',
        lessonId: 3,
        type: 'mcq',
        prompt: 'Why does MSE square each error instead of just summing raw residuals (y − ŷ)?',
        options: [
          'Because squaring makes numbers smaller than 1',
          'So positive and negative errors do not cancel out, and large errors get penalized more',
          'Because SQL cannot sum negative numbers',
          'To turn regression into classification',
        ],
        correctIndex: 1,
        explanation:
          'Without squaring (or absolute value), +10 and −10 sum to 0 and look "perfect." Squaring also penalizes outliers heavily and creates a smooth bowl curve.',
      },
      {
        id: 'l3-q3',
        lessonId: 3,
        type: 'short',
        prompt: 'In ŷ = 4x + 20, what does the slope w = 4 mean in plain English?',
        hint: 'What happens to ŷ when x increases by 1?',
        conceptGroups: [
          ['increase', 'rise', 'goes up', 'change'],
          ['1', 'one', 'unit'],
          ['4', 'four'],
        ],
        minGroups: 2,
        sampleAnswer: 'Every time x increases by 1 unit, the predicted output ŷ increases by 4 units.',
        explanation:
          'The weight/slope quantifies sensitivity: Δŷ / Δx = 4.',
      },
      {
        id: 'l3-q4',
        lessonId: 3,
        type: 'short',
        prompt: 'What is a residual in linear regression?',
        hint: 'Formula: y − ŷ.',
        conceptGroups: [
          ['difference', 'gap', 'error', 'distance', 'subtract'],
          ['actual', 'true', 'real', 'observed'],
          ['predict', 'line', 'ŷ', 'y-hat'],
        ],
        minGroups: 2,
        sampleAnswer: 'The vertical difference between the actual value (y) and the line’s predicted value (ŷ): y − ŷ.',
        explanation:
          'Smaller residuals across all points mean a tighter, lower-MSE fit.',
      },
    ],
  },
  {
    id: 4,
    slug: 'multiple-linear-regression',
    day: 2,
    estimatedMinutes: 35,
    difficulty: 'Medium',
    title: 'Multiple Linear Regression',
    shortTitle: 'Multiple Regression',
    visualId: 'multiple-regression',
    visualPrompt:
      'Adjust house features (size, rooms, age) and weights to watch each feature’s dollar contribution stack up. Toggle Feature Scaling to compare raw vs. standardized weights.',
    plainLanguage: [
      'Real predictions depend on many inputs at once, so we generalize the line to a weighted sum: ŷ = w₁x₁ + w₂x₂ + … + wₙxₙ + b.',
      'Each weight wᵢ says how much ŷ changes when feature xᵢ rises by 1 unit—holding all other features constant.',
      'Without feature scaling, a feature measured in thousands (e.g., sqft) gets a tiny weight compared to one measured 1–5 (e.g., bedrooms), making raw weights misleading.',
    ],
    concreteExample: {
      title: 'House Price from Size, Rooms, and Age',
      body: 'Price = $180·(Size m²) + $12k·(Rooms) − $2.5k·(Age) + $40k. A newer house with an extra room adds +$12k, while each extra year of age subtracts $2.5k.',
    },
    whyItMatters:
      'Almost every real-world tabular ML problem has dozens or thousands of columns—this dot-product form (wᵀx + b) is the building block of perceptrons and linear layers.',
    formulas: [
      {
        label: 'Vectorized Prediction',
        expression: 'ŷ = wᵀx + b = Σ wᵢxᵢ + b',
        symbols: [
          { symbol: 'xᵢ', meaning: 'Value of the i-th feature' },
          { symbol: 'wᵢ', meaning: 'Weight for feature i (holding others fixed)' },
          { symbol: 'b', meaning: 'Baseline bias / intercept' },
        ],
      },
      {
        label: 'Z-Score Feature Scaling',
        expression: 'z = (x − μ) / σ',
        symbols: [
          { symbol: 'μ', meaning: 'Mean of the feature column' },
          { symbol: 'σ', meaning: 'Standard deviation of the column' },
        ],
      },
    ],
    csBridge:
      'Each row is an array `x`, weights are array `w`, and prediction is literally a dot-product loop plus `b` (or `np.dot(w, x) + b`).',
    firstTerms: ['feature scaling', 'multicollinearity'],
    examTips: [
      'Always say "holding all other features constant" when interpreting a regression weight wᵢ.',
      'Watch out for multicollinearity (e.g., both height_cm and height_in as columns): predictions can stay fine, but individual weights become unstable.',
    ],
    quiz: [
      {
        id: 'l4-q1',
        lessonId: 4,
        type: 'mcq',
        prompt: 'In Price = 1500·size + 12000·rooms − 2000·age + 50000, what does −2000 mean?',
        options: [
          'Older houses are always worth −$2,000 total',
          'Each extra year of age decreases predicted price by $2,000, holding size and rooms constant',
          'Age is irrelevant and should be deleted',
          'You cannot have negative weights in linear regression',
        ],
        correctIndex: 1,
        explanation:
          'A negative weight means an inverse relationship: +1 year of age shifts predicted price down by $2,000 while other features stay fixed.',
      },
      {
        id: 'l4-q2',
        lessonId: 4,
        type: 'mcq',
        prompt: 'What happens if you include both area_sqft and area_sqm as features in the same regression?',
        options: [
          'Accuracy doubles automatically',
          'Multicollinearity makes individual weights unreliable/unstable',
          'The model switches into logistic regression',
          'Bias b is forced to zero',
        ],
        correctIndex: 1,
        explanation:
          'Because area_sqft = 10.764 × area_sqm, the two columns carry identical information (multicollinearity), so infinitely many weight combos give the same predictions.',
      },
      {
        id: 'l4-q3',
        lessonId: 4,
        type: 'short',
        prompt: 'Why is feature scaling helpful before interpreting weights or running gradient descent?',
        hint: 'Compare sqft (500–4000) vs bedrooms (1–5).',
        conceptGroups: [
          ['scale', 'range', 'unit', 'same', 'comparable'],
          ['dominat', 'faster', 'converg', 'compare', 'skew', 'balanced'],
        ],
        minGroups: 2,
        sampleAnswer:
          'It puts all features on a comparable range so large-unit features do not dominate gradient steps and standardized weights can be compared fairly.',
        explanation:
          'Without scaling, the loss bowl stretches into a narrow canyon and raw weights reflect unit sizes rather than true importance.',
      },
      {
        id: 'l4-q4',
        lessonId: 4,
        type: 'short',
        prompt: 'In multiple linear regression, what geometric shape does the model fit when there are 2 input features (x₁, x₂)?',
        hint: '1 feature → line; 2 features → flat 2D surface in 3D.',
        conceptGroups: [['plane', 'flat surface', 'hyperplane']],
        minGroups: 1,
        sampleAnswer: 'A flat plane in 3D space (and a hyperplane for 3+ features).',
        explanation:
          'Adding a second feature lifts the 1D line into a flat tilted sheet (plane) over the (x₁, x₂) grid.',
      },
    ],
  },
  {
    id: 5,
    slug: 'gradient-descent',
    day: 2,
    estimatedMinutes: 40,
    difficulty: 'Medium',
    title: 'Gradient Descent',
    shortTitle: 'Gradient Descent',
    visualId: 'gradient-descent',
    visualPrompt:
      'Set the learning rate (α) and start position, then press Step or Play. Watch the ball roll downhill on the loss bowl while the regression line snaps into place.',
    plainLanguage: [
      'Gradient descent is an iterative algorithm that finds the lowest point of a loss function by taking small steps downhill.',
      'At the current weight w, the derivative (slope) tells you which way goes uphill—so subtracting a fraction of it moves you downhill.',
      'The learning rate (α) sets your step size: too tiny crawls slowly; too huge overshoots the bottom and can diverge to infinity.',
    ],
    concreteExample: {
      title: 'Blindfolded Hiker in a Valley',
      body: 'You cannot see the whole valley, so you feel the slope under your boots (gradient). If the ground tilts up to the right (+slope), you step left (−). Repeat until the ground feels flat (slope ≈ 0).',
    },
    whyItMatters:
      'Gradient descent is the engine that trains almost all modern ML models—from linear regression to giant deep neural networks.',
    formulas: [
      {
        label: 'Weight Update Rule',
        expression: 'w ← w − α · (∂L / ∂w)',
        symbols: [
          { symbol: 'w', meaning: 'Current model weight' },
          { symbol: 'α', meaning: 'Learning rate (positive step size hyperparameter)' },
          { symbol: '∂L / ∂w', meaning: 'Slope (gradient) of loss L with respect to w' },
        ],
      },
    ],
    csBridge:
      'It is literally a `for step in range(epochs): w -= lr * gradient(w)` loop updating a variable until `abs(grad) < eps`.',
    firstTerms: ['gradient descent', 'learning rate', 'derivative', 'epoch'],
    examTips: [
      'If loss climbs higher and higher or turns NaN, the learning rate α is almost always too large.',
      'Notice the minus sign: when slope is positive, w decreases; when slope is negative, w increases—both push toward the minimum.',
    ],
    quiz: [
      {
        id: 'l5-q1',
        lessonId: 5,
        type: 'mcq',
        prompt: 'If the current slope ∂L/∂w is negative (−4), which direction does w ← w − α(∂L/∂w) move w?',
        options: [
          'Decreases w (moves left)',
          'Increases w (moves right)',
          'Keeps w unchanged',
          'Sets w equal to 0',
        ],
        correctIndex: 1,
        explanation:
          'Subtracting a negative number adds a positive amount: w − α(−4) = w + 4α, so w moves right toward the minimum.',
      },
      {
        id: 'l5-q2',
        lessonId: 5,
        type: 'mcq',
        prompt: 'What happens when the learning rate α is way too small (e.g. 0.00001)?',
        options: [
          'Loss diverges wildly to infinity',
          'Gradient flips sign every iteration',
          'Convergence is extremely slow and takes too many steps',
          'It instantly jumps to the global minimum in 1 step',
        ],
        correctIndex: 2,
        explanation:
          'A tiny α multiplies the gradient into minuscule updates, so the model crawls downhill painfully slowly.',
      },
      {
        id: 'l5-q3',
        lessonId: 5,
        type: 'mcq',
        prompt: 'At the exact bottom (local minimum) of a smooth loss bowl, what is the gradient ∂L/∂w?',
        options: ['Infinity', 'Equal to α', 'Zero', 'Negative one'],
        correctIndex: 2,
        explanation:
          'At a smooth minimum the tangent line is flat, so the slope is 0 and updates naturally stop.',
      },
      {
        id: 'l5-q4',
        lessonId: 5,
        type: 'short',
        prompt: 'What happens if the learning rate α is set far too high?',
        hint: 'Imagine jumping across a valley instead of walking down.',
        conceptGroups: [
          ['overshoot', 'bounce', 'jump over', 'skip past', 'oscillat'],
          ['diverg', 'explode', 'increase', 'worse', 'never converge', 'miss'],
        ],
        minGroups: 1,
        sampleAnswer:
          'Steps overshoot the minimum, bouncing back and forth higher up the sides and potentially diverging instead of converging.',
        explanation:
          'Huge step sizes over-correct past the valley floor, causing loss to oscillate or explode.',
      },
    ],
  },
  {
    id: 6,
    slug: 'decision-trees',
    day: 2,
    estimatedMinutes: 35,
    difficulty: 'Medium',
    title: 'Decision Trees',
    shortTitle: 'Decision Trees',
    visualId: 'decision-trees',
    visualPrompt:
      'Click through the loan-approval tree branches to see which rows reach each leaf, then switch the Root Split feature to compare Entropy, Gini, and Information Gain.',
    plainLanguage: [
      'A decision tree classifies data by asking a sequence of yes/no questions (like nested `if/else` blocks) until reaching a leaf prediction.',
      'To pick the BEST question at each node, it measures group disorder using Entropy or Gini impurity—0 means completely pure (one class).',
      'Information Gain = parent impurity − weighted child impurity. The tree greedily picks the split with the highest Information Gain.',
    ],
    concreteExample: {
      title: 'Loan Approval Tree',
      body: 'If you have 10 applicants (5 Approve, 5 Reject), entropy is maximally messy (1.0). Splitting on "Credit Score ≥ 680" separates almost all approvals from rejections, dropping entropy sharply and producing huge Information Gain.',
    },
    whyItMatters:
      'Trees are transparent, need zero feature scaling, and power top tabular algorithms like Random Forests and XGBoost.',
    formulas: [
      {
        label: 'Entropy (Binary)',
        expression: 'H(S) = −p₊ log₂(p₊) − p₋ log₂(p₋)',
        symbols: [
          { symbol: 'p₊, p₋', meaning: 'Fraction of positive / negative rows in node S' },
          { symbol: 'H = 0', meaning: 'Pure node (all rows same class)' },
        ],
      },
      {
        label: 'Information Gain',
        expression: 'IG(S, A) = H(S) − Σ (|Sᵥ|/|S|)·H(Sᵥ)',
        symbols: [
          { symbol: 'A', meaning: 'Candidate feature we split on' },
          { symbol: 'Sᵥ', meaning: 'Subset of rows taking branch value v' },
        ],
      },
    ],
    csBridge:
      'A trained decision tree is literally a hierarchy of readable `if feature <= threshold: ... else: ...` statements.',
    firstTerms: ['entropy', 'Gini impurity', 'information gain'],
    examTips: [
      'Always memorize: pure node = entropy 0; 50/50 split = entropy 1.0 (Gini 0.5).',
      'Deep trees with no depth limit easily overfit—pruning or capping `max_depth` prevents memorization.',
    ],
    quiz: [
      {
        id: 'l6-q1',
        lessonId: 6,
        type: 'mcq',
        prompt: 'A tree node contains 8 Approved rows and 0 Rejected rows. What is its entropy?',
        options: ['1.0', '0.5', '0.0', '8.0'],
        correctIndex: 2,
        explanation:
          'The node is 100% pure (zero uncertainty), so Entropy = 0 and Gini = 0.',
      },
      {
        id: 'l6-q2',
        lessonId: 6,
        type: 'mcq',
        prompt: 'When evaluating 3 possible root splits (Feature A: IG=0.12, B: IG=0.58, C: IG=0.31), which one does ID3 pick?',
        options: ['Feature A', 'Feature B', 'Feature C', 'Whichever has the most unique values'],
        correctIndex: 1,
        explanation:
          'Decision trees greedily choose the feature with the highest Information Gain because it removes the most impurity in one step.',
      },
      {
        id: 'l6-q3',
        lessonId: 6,
        type: 'mcq',
        prompt: 'What is the main risk of letting a decision tree grow completely unconstrained (no max depth)?',
        options: [
          'It will severely underfit the training data',
          'It will overfit by memorizing individual noisy training rows',
          'It requires feature scaling to run',
          'It becomes identical to linear regression',
        ],
        correctIndex: 1,
        explanation:
          'An unconstrained tree keeps splitting until every single training point sits in its own tiny pure leaf, memorizing noise.',
      },
      {
        id: 'l6-q4',
        lessonId: 6,
        type: 'short',
        prompt: 'How do you compute Information Gain for a candidate split?',
        hint: 'Compare parent entropy with the children’s entropy.',
        conceptGroups: [
          ['parent', 'before', 'original', 'minus', 'subtract', 'drop', 'reduction'],
          ['weight', 'average', 'child', 'after', 'subset', 'branch'],
        ],
        minGroups: 2,
        sampleAnswer:
          'Parent entropy minus the weighted average entropy of the child subsets after splitting.',
        explanation:
          'IG = H(parent) − Σ (|child|/|parent|) · H(child). Higher IG means cleaner child groups.',
      },
    ],
  },
];
