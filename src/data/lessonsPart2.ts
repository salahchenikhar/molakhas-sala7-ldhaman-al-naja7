import type { LessonData } from '../types/ml';

export const LESSONS_PART_2: LessonData[] = [
  {
    id: 7,
    slug: 'naive-bayes',
    day: 3,
    estimatedMinutes: 35,
    difficulty: 'Medium',
    title: 'Naive Bayes',
    shortTitle: 'Naive Bayes',
    visualId: 'naive-bayes',
    visualPrompt:
      'Toggle words in an incoming email on/off to see Prior × word Likelihoods update the Spam vs. Not Spam posterior bars. Try adding an unseen word with Laplace Smoothing off vs. on.',
    plainLanguage: [
      'Naive Bayes uses Bayes’ theorem to compute how likely each class is given the observed features—and picks the highest posterior score.',
      'It is called "naive" because it assumes every feature (like words in an email) is conditionally independent given the class—rarely strictly true, yet surprisingly accurate.',
      'If a word never appeared in training spam emails, its raw likelihood is 0 and wipes out the whole product. Laplace smoothing fixes this by adding +1 to every count.',
    ],
    concreteExample: {
      title: 'Email Spam Filter',
      body: 'Start with the baseline prior (say 40% of emails are spam). Each word in the email multiplies the score by its likelihood P(word | Spam). Words like "free" and "win" boost Spam; "invoice" and "meeting" boost Not Spam.',
    },
    whyItMatters:
      'Blazing fast to train (just SQL-style `COUNT / GROUP BY`!), handles huge text vocabularies cleanly, and serves as a strong exam & production baseline.',
    formulas: [
      {
        label: 'Bayes’ Theorem',
        expression: 'P(C | x) ∝ P(C) · ∏ P(xᵢ | C)',
        symbols: [
          { symbol: 'P(C | x)', meaning: 'Posterior: class probability after seeing features' },
          { symbol: 'P(C)', meaning: 'Prior: baseline class frequency' },
          { symbol: 'P(xᵢ | C)', meaning: 'Likelihood of feature i inside class C' },
        ],
      },
      {
        label: 'Laplace Smoothing',
        expression: 'P(w | C) = (count(w, C) + 1) / (total(C) + |V|)',
        symbols: [
          { symbol: '+1', meaning: 'Prevents zero probabilities for unseen words' },
          { symbol: '|V|', meaning: 'Vocabulary size (number of distinct words)' },
        ],
      },
    ],
    csBridge:
      'Training Naive Bayes is basically building a hash map of counts per class: `GROUP BY label, word` — zero gradient loops needed.',
    firstTerms: ['prior', 'likelihood', 'posterior', 'Laplace smoothing'],
    examTips: [
      'We can drop the denominator P(x) when picking the winning class because it is identical for both classes.',
      'In code, people add `log(P)` instead of multiplying tiny probabilities to prevent floating-point underflow.',
    ],
    quiz: [
      {
        id: 'l7-q1',
        lessonId: 7,
        type: 'mcq',
        prompt: 'Why is Naive Bayes called "naive"?',
        options: [
          'It cannot handle text data',
          'It assumes features are conditionally independent given the class label',
          'It always predicts the majority class',
          'It refuses to use probability theory',
        ],
        correctIndex: 1,
        explanation:
          'Assuming words like "credit" and "card" occur independently inside spam is a simplifying ("naive") assumption—yet it makes math tiny and works great in practice.',
      },
      {
        id: 'l7-q2',
        lessonId: 7,
        type: 'mcq',
        prompt: 'Without Laplace smoothing, what happens if a test email contains a word that appeared 0 times in training spam emails?',
        options: [
          'The word is automatically deleted safely',
          'The entire Spam probability product becomes 0 regardless of other spammy words',
          'Spam probability shoots to 100%',
          'The model throws a syntax error',
        ],
        correctIndex: 1,
        explanation:
          'Because Naive Bayes multiplies all word likelihoods together, a single 0 zeroes out the entire score.',
      },
      {
        id: 'l7-q3',
        lessonId: 7,
        type: 'short',
        prompt: 'In Bayes’ theorem, what is the difference between the prior P(C) and the posterior P(C | x)?',
        hint: 'Before vs. after seeing the evidence/features.',
        conceptGroups: [
          ['before', 'baseline', 'initial', 'without'],
          ['after', 'given', 'update', 'evidence', 'observ', 'feature'],
        ],
        minGroups: 2,
        sampleAnswer:
          'Prior P(C) is the baseline probability before seeing any features; posterior P(C | x) is the updated probability after observing features x.',
        explanation:
          'Bayes’ rule turns prior belief + feature likelihoods into posterior belief.',
      },
      {
        id: 'l7-q4',
        lessonId: 7,
        type: 'short',
        prompt: 'What problem does Laplace smoothing (+1 smoothing) solve?',
        hint: 'Think about unseen words multiplied together.',
        conceptGroups: [['zero', '0', 'unseen', 'never seen', 'missing']],
        minGroups: 1,
        sampleAnswer:
          'It prevents unseen features from giving a zero probability that wipes out the entire class probability product.',
        explanation:
          'Adding 1 to each count (and |V| to the denominator) guarantees every word keeps a small positive probability.',
      },
    ],
  },
  {
    id: 8,
    slug: 'k-nearest-neighbour',
    day: 3,
    estimatedMinutes: 30,
    difficulty: 'Easy-Med',
    title: 'K-Nearest Neighbour (KNN)',
    shortTitle: 'K-Nearest Neighbour',
    visualId: 'knn',
    visualPrompt:
      'Drag the target query point around the plot, click empty space to add training points, adjust K (1 to 11), and swap between Euclidean and Manhattan distance.',
    plainLanguage: [
      'KNN is a lazy learning algorithm: it does zero training math—it simply stores all labeled points in memory.',
      'To classify a new point, measure its distance to every stored point, grab the K closest neighbors, and let them majority-vote (or average for regression).',
      'Small K (like K=1) tracks local noise closely (overfitting). Large K smooths the boundary out—go too big and you miss local clusters (underfitting).',
    ],
    concreteExample: {
      title: 'Guessing a Fruit or Movie Taste',
      body: 'If K = 5 and the 5 closest users to you rated a movie [Like, Like, Like, Skip, Like], KNN predicts "Like" (4–1 vote).',
    },
    whyItMatters:
      'Super intuitive baseline for both classification and regression, and a classic exam comparison for distance metrics and the bias-variance trade-off.',
    formulas: [
      {
        label: 'Euclidean Distance',
        expression: 'd(a, b) = √ Σ (aᵢ − bᵢ)²',
        symbols: [
          { symbol: 'aᵢ, bᵢ', meaning: 'Coordinate i of query and training point' },
          { symbol: 'Manhattan', meaning: 'Alternative: Σ |aᵢ − bᵢ| (city-block)' },
        ],
      },
    ],
    csBridge:
      'In code, KNN is a simple scan: sort training rows by `dist(row, query)`, slice `[:k]`, and take the mode/mean.',
    firstTerms: ['Euclidean distance', 'lazy learning'],
    examTips: [
      'Always use an odd K for binary classification to avoid 50/50 vote ties.',
      'KNN requires feature scaling! Without it, a column measured in dollars completely overpowers age in years inside the distance sum.',
    ],
    quiz: [
      {
        id: 'l8-q1',
        lessonId: 8,
        type: 'mcq',
        prompt: 'Why is KNN often called a "lazy learner"?',
        options: [
          'It only checks 10% of the training data randomly',
          'It skips fitting parameters during training and pushes all computation to prediction time',
          'It stops after 1 epoch of gradient descent',
          'It cannot classify more than two classes',
        ],
        correctIndex: 1,
        explanation:
          'Training is O(1) (just store the data). All distance calculations happen lazily when a query point arrives.',
      },
      {
        id: 'l8-q2',
        lessonId: 8,
        type: 'mcq',
        prompt: 'In binary classification with KNN, why is K typically chosen as an odd number (like 3, 5, 7)?',
        options: [
          'Euclidean distance only works with odd K',
          'To avoid exact tie votes between the two classes',
          'Even numbers make decision boundaries disappear',
          'To speed up sorting',
        ],
        correctIndex: 1,
        explanation:
          'With two classes, an odd K guarantees a strict majority vote with no 50/50 tie.',
      },
      {
        id: 'l8-q3',
        lessonId: 8,
        type: 'mcq',
        prompt: 'What happens if you feed unscaled features—income ($20k–$200k) and age (18–70)—into KNN?',
        options: [
          'Age dominates the distance calculation',
          'Income dominates Euclidean distance, making age nearly invisible',
          'KNN automatically normalizes them by default',
          'Predictions become identical to Naive Bayes',
        ],
        correctIndex: 1,
        explanation:
          'A difference of $1,000 squared is 1,000,000, completely drowning out a 20-year age difference squared (400).',
      },
      {
        id: 'l8-q4',
        lessonId: 8,
        type: 'short',
        prompt: 'Compare using K = 1 versus a very large K (say K = 50 out of 60 points).',
        hint: 'Think overfitting vs. underfitting / boundary smoothness.',
        conceptGroups: [
          ['overfit', 'noisy', 'jagged', 'memoriz', 'sensitive'],
          ['underfit', 'smooth', 'simple', 'majority', 'blur'],
        ],
        minGroups: 2,
        sampleAnswer:
          'K = 1 creates a jagged, noise-sensitive boundary (overfitting), while a very large K over-smooths and tends to just predict the overall majority class (underfitting).',
        explanation:
          'Tuning K balances local detail against global smoothness.',
      },
    ],
  },
  {
    id: 9,
    slug: 'k-means',
    day: 3,
    estimatedMinutes: 35,
    difficulty: 'Medium',
    title: 'K-means Clustering',
    shortTitle: 'K-means',
    visualId: 'kmeans',
    visualPrompt:
      'Drag points or load a preset (try Rings!), set K (2–5), and alternate Assign Points → Move Centroids step by step while watching WCSS (inertia) drop.',
    plainLanguage: [
      'K-means is unsupervised: there are NO labels—it discovers K natural groups by iterating two simple steps.',
      'Step 1 (Assign): Attach every point to its nearest centroid. Step 2 (Update): Move each centroid to the average (mean) position of its assigned points.',
      'Repeat until centroids stop moving. Because bad random starts can get stuck in poor clusters, we usually run K-means multiple times and keep the lowest WCSS.',
    ],
    concreteExample: {
      title: 'Customer Segmentation',
      body: 'Plot customers by Annual Spend and Visit Frequency with zero labels. K-means with K = 3 naturally groups them into Bargain Hunters, Regulars, and VIP Spenders.',
    },
    whyItMatters:
      'Fastest go-to algorithm for discovering hidden groups, compressing data, and preprocessing unlabeled datasets.',
    formulas: [
      {
        label: 'Objective (WCSS / Inertia)',
        expression: 'J = Σₖ Σᵢ∈Cₖ ‖xᵢ − μₖ‖²',
        symbols: [
          { symbol: 'Cₖ', meaning: 'Set of points currently assigned to cluster k' },
          { symbol: 'μₖ', meaning: 'Centroid (mean vector) of cluster k' },
        ],
      },
    ],
    csBridge:
      'Think of Step 2 as running `SELECT cluster_id, AVG(x), AVG(y) FROM points GROUP BY cluster_id` inside a loop.',
    firstTerms: ['centroid', 'WCSS'],
    examTips: [
      'Know how to pick K: plot WCSS vs. K and look for the "Elbow" where extra clusters stop giving big drops.',
      'K-means assumes roughly spherical, equal-sized clusters—watch it struggle on concentric rings or moons in the simulator!',
    ],
    quiz: [
      {
        id: 'l9-q1',
        lessonId: 9,
        type: 'mcq',
        prompt: 'What are the two repeating steps inside K-means after initializing centroids?',
        options: [
          'Compute entropy → Split nodes',
          'Assign points to nearest centroid → Move centroids to the mean of their assigned points',
          'Compute gradient → Subtract learning rate',
          'Compute priors → Multiply likelihoods',
        ],
        correctIndex: 1,
        explanation:
          'Each iteration alternates Assignment (nearest centroid) and Update (recompute centroid mean) until convergence.',
      },
      {
        id: 'l9-q2',
        lessonId: 9,
        type: 'mcq',
        prompt: 'How does the Elbow Method help choose K in K-means?',
        options: [
          'It picks the K where WCSS equals 0',
          'It picks the K where the drop in WCSS suddenly slows down (forms a bend)',
          'It always chooses K = number of features',
          'It maximizes Euclidean distance to outliers',
        ],
        correctIndex: 1,
        explanation:
          'WCSS always shrinks as K increases (hitting 0 when K = n). The elbow highlights the sweet spot of diminishing returns.',
      },
      {
        id: 'l9-q3',
        lessonId: 9,
        type: 'short',
        prompt: 'Why might two runs of K-means on the exact same dataset produce different clusters?',
        hint: 'Think about where centroids start on iteration 0.',
        conceptGroups: [
          ['random', 'initial', 'start', 'seed'],
          ['local', 'stuck', 'suboptimal', 'different'],
        ],
        minGroups: 1,
        sampleAnswer:
          'Random starting positions for the centroids can lead the loop to converge to different local optima.',
        explanation:
          'To fight bad initializations, libraries run K-means multiple times (or use K-means++) and pick the lowest WCSS.',
      },
      {
        id: 'l9-q4',
        lessonId: 9,
        type: 'short',
        prompt: 'Name one key difference between KNN and K-means (exam favorite!).',
        hint: 'Supervised vs unsupervised, labels vs clusters.',
        conceptGroups: [
          ['supervised', 'unsupervised', 'no label', 'unlabeled'],
          ['classif', 'cluster', 'predict', 'group'],
        ],
        minGroups: 1,
        sampleAnswer:
          'KNN is supervised (uses labeled data to classify/predict), whereas K-means is unsupervised (groups unlabeled data into K clusters).',
        explanation:
          'Students often mix them up because both start with "K"—KNN is supervised classification/regression; K-means is unsupervised clustering.',
      },
    ],
  },
  {
    id: 10,
    slug: 'perceptron',
    day: 4,
    estimatedMinutes: 35,
    difficulty: 'Med-Hard',
    title: 'Perceptron',
    shortTitle: 'Perceptron',
    visualId: 'perceptron',
    visualPrompt:
      'Pick AND, OR, or try solving XOR! Toggle inputs x₁ and x₂, drag weights w₁, w₂, and bias b to watch the weighted sum flow through the step gate and shift the 2D boundary line.',
    plainLanguage: [
      'A perceptron is a single artificial neuron: it multiplies each input by a weight, adds a bias b, and passes the result through a step activation function (0 or 1).',
      'Geometrically, w₁x₁ + w₂x₂ + b = 0 is a straight line separating output 1 from output 0.',
      'It learns linearly separable rules like AND and OR easily—but it is mathematically impossible for ONE straight line to separate XOR.',
    ],
    concreteExample: {
      title: 'Modeling an AND Gate',
      body: 'Set w₁ = 1, w₂ = 1, and b = −1.5. Only when BOTH x₁=1 and x₂=1 does z = 1+1−1.5 = +0.5 ≥ 0 → output 1! All other pairs give negative z → output 0.',
    },
    whyItMatters:
      'The perceptron is the direct ancestor of deep learning—and its famous XOR failure is the exact reason we stack multiple layers in Lesson 11.',
    formulas: [
      {
        label: 'Perceptron Forward Pass',
        expression: 'z = w₁x₁ + w₂x₂ + b,   ŷ = step(z)',
        symbols: [
          { symbol: 'wᵢ', meaning: 'Weight controlling input importance/sign' },
          { symbol: 'b', meaning: 'Bias shifting the decision boundary line' },
          { symbol: 'step(z)', meaning: 'Outputs 1 if z ≥ 0, else 0' },
        ],
      },
    ],
    csBridge:
      'Think of a perceptron as a learned logic gate: `return 1 if (w1*x1 + w2*x2 + b) >= 0 else 0`.',
    firstTerms: ['bias', 'activation function', 'linearly separable'],
    examTips: [
      'Be ready to sketch the XOR truth table ((0,0)→0, (0,1)→1, (1,0)→1, (1,1)→0) and show why no single line separates the 1s from 0s.',
      'Perceptron update rule: w ← w + α · (y − ŷ) · x (only changes weights when prediction ŷ is wrong!).',
    ],
    quiz: [
      {
        id: 'l10-q1',
        lessonId: 10,
        type: 'mcq',
        prompt: 'Which logic gate can a single perceptron NOT learn?',
        options: ['AND', 'OR', 'NOT', 'XOR'],
        correctIndex: 3,
        explanation:
          'XOR outputs 1 for (0,1) and (1,0) on opposite corners—no single straight line can separate them from (0,0) and (1,1).',
      },
      {
        id: 'l10-q2',
        lessonId: 10,
        type: 'mcq',
        prompt: 'With w₁ = 1, w₂ = 1, b = −0.5, and inputs (x₁=0, x₂=1), what does a step perceptron output?',
        options: ['0', '1', '0.5', '−0.5'],
        correctIndex: 1,
        explanation:
          'z = 1(0) + 1(1) − 0.5 = +0.5. Since z ≥ 0, step(z) outputs 1. (That works as an OR gate!)',
      },
      {
        id: 'l10-q3',
        lessonId: 10,
        type: 'short',
        prompt: 'What is the geometric role of the bias term b in a perceptron?',
        hint: 'What happens if b is missing (always 0)?',
        conceptGroups: [
          ['shift', 'move', 'translate', 'offset', 'intercept', 'threshold'],
          ['origin', '0,0', 'zero', 'line', 'boundary'],
        ],
        minGroups: 1,
        sampleAnswer:
          'Bias shifts the decision boundary line away from the origin (0, 0), acting like an adjustable firing threshold.',
        explanation:
          'Without bias, every line w·x = 0 is trapped passing through (0, 0).',
      },
      {
        id: 'l10-q4',
        lessonId: 10,
        type: 'short',
        prompt: 'What does "linearly separable" mean?',
        hint: 'Can a single line separate the two classes?',
        conceptGroups: [
          ['straight line', 'single line', 'hyperplane', 'linear'],
          ['separat', 'divid', 'split'],
        ],
        minGroups: 2,
        sampleAnswer:
          'A dataset is linearly separable if a single straight line (or hyperplane) can cleanly divide the two classes with zero errors.',
        explanation:
          'AND and OR are linearly separable; XOR is not.',
      },
    ],
  },
  {
    id: 11,
    slug: 'multi-layer-perceptron',
    day: 4,
    estimatedMinutes: 45,
    difficulty: 'Hard',
    title: 'Multi-Layer Perceptron (MLP)',
    shortTitle: 'Multi-Layer Perceptron',
    visualId: 'mlp',
    visualPrompt:
      'Toggle inputs (x₁, x₂), choose an activation (ReLU, Sigmoid, Tanh), click any weight edge to adjust it, and watch values pulse through the hidden layer into the XOR decision map. Trigger Backprop Error Flow to see gradients travel backward.',
    plainLanguage: [
      'An MLP stacks perceptrons into layers: an Input Layer, one or more Hidden Layers, and an Output Layer.',
      'Each hidden neuron draws its own simple boundary (like OR and NAND), and the output neuron combines them—solving curved, nonlinear problems like XOR effortlessly.',
      'Nonlinear activations (ReLU, Sigmoid, Tanh) are crucial: without them, stacking 100 linear layers collapses back into a single straight line. Training uses backpropagation to assign error blame backward to every weight.',
    ],
    concreteExample: {
      title: 'Solving XOR with 2 Hidden Neurons',
      body: 'Neuron h₁ computes OR(x₁, x₂), Neuron h₂ computes NAND(x₁, x₂), and Output computes AND(h₁, h₂). Together they produce XOR—something a lone perceptron can never do!',
    },
    whyItMatters:
      'MLPs are the foundation of modern deep learning—from image classifiers to transformers, every network relies on stacked nonlinear layers trained with backpropagation.',
    formulas: [
      {
        label: 'Layer Forward Pass',
        expression: 'aˡ = σ(Wˡ · aˡ⁻¹ + bˡ)',
        symbols: [
          { symbol: 'aˡ', meaning: 'Activations (outputs) of layer l' },
          { symbol: 'Wˡ', meaning: 'Weight matrix connecting layer l−1 to layer l' },
          { symbol: 'σ', meaning: 'Nonlinear activation (ReLU = max(0,z), Sigmoid = 1/(1+e⁻ᶻ))' },
        ],
      },
    ],
    csBridge:
      'Forward pass = nested matrix multiplies + activation calls. Backpropagation = reverse-mode chain rule telling each weight how much it contributed to the final loss.',
    firstTerms: ['backpropagation'],
    examTips: [
      'Classic exam trap: "If you stack 5 hidden layers with NO activation function, can it solve XOR?" NO—composition of linear functions is still linear!',
      'Memorize ReLU(z) = max(0, z) and Sigmoid output range (0, 1).',
    ],
    quiz: [
      {
        id: 'l11-q1',
        lessonId: 11,
        type: 'mcq',
        prompt: 'Why are nonlinear activation functions (like ReLU or Sigmoid) essential in hidden layers?',
        options: [
          'They reduce the dataset size automatically',
          'Without them, multiple stacked linear layers collapse into one single linear function and cannot solve nonlinear tasks like XOR',
          'They turn every weight into an integer',
          'They eliminate the need for training data',
        ],
        correctIndex: 1,
        explanation:
          'A linear combination of linear functions is still just a line/plane. Nonlinear activations bend the space so hidden layers can capture curved boundaries.',
      },
      {
        id: 'l11-q2',
        lessonId: 11,
        type: 'mcq',
        prompt: 'What is the output of ReLU(−3.5) and ReLU(2.4)?',
        options: ['−3.5 and 2.4', '0 and 2.4', '0 and 1', '1 and 2.4'],
        correctIndex: 1,
        explanation:
          'ReLU(z) = max(0, z), so negatives clip cleanly to 0 while positive numbers pass through unchanged.',
      },
      {
        id: 'l11-q3',
        lessonId: 11,
        type: 'mcq',
        prompt: 'How does backpropagation actually update the weights inside an MLP?',
        options: [
          'It picks random weights each epoch until accuracy hits 100%',
          'It uses the chain rule to compute each weight’s gradient from output error back to input, then updates weights via gradient descent',
          'It copies the last layer’s weights into the first layer',
          'It only updates the output bias and freezes hidden weights',
        ],
        correctIndex: 1,
        explanation:
          'Backpropagation computes ∂L/∂w efficiently backward through every layer, and gradient descent steps each weight downhill.',
      },
      {
        id: 'l11-q4',
        lessonId: 11,
        type: 'short',
        prompt: 'In one sentence, how does an MLP solve XOR when a single perceptron fails?',
        hint: 'Think about combining two straight lines via a hidden layer.',
        conceptGroups: [
          ['hidden', 'layer', 'combin', 'multiple', 'two'],
          ['nonlinear', 'curve', 'and', 'or', 'nand', 'region', 'boundar'],
        ],
        minGroups: 1,
        sampleAnswer:
          'Hidden-layer neurons combine multiple linear boundaries with nonlinear activations (like OR + NAND → AND) to form a nonlinear decision region that separates XOR.',
        explanation:
          'One line cannot slice XOR, but two lines combined by an output neuron isolate the diagonal corners cleanly.',
      },
      {
        id: 'l11-q5',
        lessonId: 11,
        type: 'short',
        prompt: 'What calculus rule powers backpropagation across stacked layers?',
        hint: 'Used for derivatives of composed functions f(g(x)).',
        conceptGroups: [['chain rule', 'chain']],
        minGroups: 1,
        sampleAnswer: 'The chain rule.',
        explanation:
          'Because a network is a composition of functions across layers, the chain rule lets us multiply local derivatives backward efficiently.',
      },
    ],
  },
];
