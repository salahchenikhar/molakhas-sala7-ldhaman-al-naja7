import type { GlossaryEntry } from '../types/ml';

export const GLOSSARY: Record<string, GlossaryEntry> = {
  percept: {
    term: 'percept',
    shortDef: 'A single snapshot of input data an agent reads from its sensors right now.',
    csAnalogy: 'Like the argument passed into a sensor callback function.',
  },
  PEAS: {
    term: 'PEAS',
    shortDef: 'Framework to specify an agent: Performance measure, Environment, Actuators, Sensors.',
    csAnalogy: 'Think of it as the full interface spec before writing code.',
  },
  feature: {
    term: 'feature',
    shortDef: 'An input variable (x) used to make a prediction.',
    csAnalogy: 'A column in a SQL table, like area_sqft or num_rooms.',
  },
  label: {
    term: 'label',
    shortDef: 'The target answer (y) the model tries to predict.',
    csAnalogy: 'The output value of a function y = f(x) in your training rows.',
  },
  overfitting: {
    term: 'overfitting',
    shortDef: 'Memorizing noise in training data so badly that predictions fail on new data.',
    csAnalogy: 'Like hard-coding exact unit-test cases instead of solving the problem.',
  },
  underfitting: {
    term: 'underfitting',
    shortDef: 'Using a model too simple to capture the real pattern in the data.',
    csAnalogy: 'Approximating a curve with a flat constant return value.',
  },
  residual: {
    term: 'residual',
    shortDef: 'The vertical gap between actual value and predicted value: y − ŷ.',
    csAnalogy: 'The signed error delta for one row.',
  },
  MSE: {
    term: 'MSE',
    shortDef: 'Mean Squared Error: average of (actual − predicted)². Punishes big errors heavily.',
    csAnalogy: 'A single float loss score returned by your evaluation loop.',
  },
  'feature scaling': {
    term: 'feature scaling',
    shortDef: 'Rescaling features to similar ranges (e.g., 0–1 or z-score) so big units do not dominate.',
    csAnalogy: 'Normalizing meters and millimeters before comparing numbers.',
  },
  multicollinearity: {
    term: 'multicollinearity',
    shortDef: 'When two or more input features are strongly correlated, making individual weights unstable.',
    csAnalogy: 'Redundant columns like storing both size_sqft and size_sqm.',
  },
  'gradient descent': {
    term: 'gradient descent',
    shortDef: 'Iterative optimization that nudges weights opposite the slope to shrink loss.',
    csAnalogy: 'A while-loop updating w = w - alpha * grad until error settles.',
  },
  'learning rate': {
    term: 'learning rate',
    shortDef: 'Step size (α) controlling how far weights move on each update.',
    csAnalogy: 'Too tiny crawls forever; too huge jumps past the minimum.',
  },
  derivative: {
    term: 'derivative',
    shortDef: 'The slope of a curve at a point, telling you which way is downhill and how steep.',
    csAnalogy: 'Local rate of change: dy / dx.',
  },
  entropy: {
    term: 'entropy',
    shortDef: 'Measure of class disorder in a group: 0 means totally pure, 1 means 50/50 mixed.',
    csAnalogy: 'Same idea as Shannon entropy in information theory.',
  },
  'Gini impurity': {
    term: 'Gini impurity',
    shortDef: 'Probability of mislabeling a random row if you guessed by class frequencies.',
    csAnalogy: 'A faster-to-compute alternative to entropy in decision trees.',
  },
  'information gain': {
    term: 'information gain',
    shortDef: 'How much entropy drops after splitting data on a feature. Higher = better split.',
    csAnalogy: 'Delta impurity before minus weighted average after.',
  },
  prior: {
    term: 'prior',
    shortDef: 'Baseline probability of a class before seeing any features, e.g., P(Spam).',
    csAnalogy: 'COUNT(class) / COUNT(*) across training rows.',
  },
  likelihood: {
    term: 'likelihood',
    shortDef: 'Probability of observing a feature given the class, e.g., P("free" | Spam).',
    csAnalogy: 'Conditional frequency grouped by class.',
  },
  posterior: {
    term: 'posterior',
    shortDef: 'Updated probability of a class after seeing all features, e.g., P(Spam | email).',
    csAnalogy: 'The final class score you compare with argmax.',
  },
  'Laplace smoothing': {
    term: 'Laplace smoothing',
    shortDef: 'Adding +1 to feature counts so an unseen word never multiplies the probability to zero.',
    csAnalogy: 'Preventing a zero-product wipeout when a key is missing from a map.',
  },
  'Euclidean distance': {
    term: 'Euclidean distance',
    shortDef: 'Straight-line distance between two feature vectors: √Σ(aᵢ − bᵢ)².',
    csAnalogy: 'Standard Pythagorean distance extended to n dimensions.',
  },
  'lazy learning': {
    term: 'lazy learning',
    shortDef: 'Algorithms like KNN that skip fitting a model and just store rows until query time.',
    csAnalogy: 'O(1) insert, O(n) scan on every lookup.',
  },
  centroid: {
    term: 'centroid',
    shortDef: 'The mean position (average vector) of all points assigned to a cluster.',
    csAnalogy: 'GROUP BY cluster_id SELECT AVG(x), AVG(y).',
  },
  WCSS: {
    term: 'WCSS',
    shortDef: 'Within-Cluster Sum of Squares (inertia): total squared distance of points to their centroid.',
    csAnalogy: 'The loss score K-means tries to shrink each iteration.',
  },
  'bias': {
    term: 'bias',
    shortDef: 'An extra learnable offset (+ b) that lets a boundary shift without crossing (0, 0).',
    csAnalogy: 'Just like the y-intercept b in y = mx + b.',
  },
  'activation function': {
    term: 'activation function',
    shortDef: 'Function applied to a neuron’s weighted sum to produce its output (Step, ReLU, Sigmoid).',
    csAnalogy: 'A gate or nonlinear mapper turning raw score z into output a.',
  },
  'linearly separable': {
    term: 'linearly separable',
    shortDef: 'When a single straight line (or hyperplane) can cleanly divide two classes.',
    csAnalogy: 'AND and OR are linearly separable; XOR is not.',
  },
  backpropagation: {
    term: 'backpropagation',
    shortDef: 'Sending output error backward using the chain rule to see how much each weight caused it.',
    csAnalogy: 'Reverse-mode automatic differentiation across the call graph.',
  },
  epoch: {
    term: 'epoch',
    shortDef: 'One full pass through the entire training dataset during learning.',
    csAnalogy: 'One outer iteration of `for epoch in range(epochs):`.',
  },
  hyperparameter: {
    term: 'hyperparameter',
    shortDef: 'A knob you set before training (like K in KNN or learning rate α), not learned from data.',
    csAnalogy: 'A config flag passed into the constructor.',
  },
};
