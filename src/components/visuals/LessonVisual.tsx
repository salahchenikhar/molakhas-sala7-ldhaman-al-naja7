import type { VisualId } from '../../types/ml';
import { AgentSimulator } from './AgentSimulator';
import { MlCoreSimulator } from './MlCoreSimulator';
import { LinearRegressionSimulator } from './LinearRegressionSimulator';
import { MultipleRegressionSimulator } from './MultipleRegressionSimulator';
import { GradientDescentSimulator } from './GradientDescentSimulator';
import { DecisionTreeSimulator } from './DecisionTreeSimulator';
import { NaiveBayesSimulator } from './NaiveBayesSimulator';
import { KnnSimulator } from './KnnSimulator';
import { KMeansSimulator } from './KMeansSimulator';
import { PerceptronSimulator } from './PerceptronSimulator';
import { MlpSimulator } from './MlpSimulator';

export function LessonVisual({ visualId }: { visualId: VisualId }) {
  switch (visualId) {
    case 'agents':
      return <AgentSimulator />;
    case 'ml-core':
      return <MlCoreSimulator />;
    case 'linear-regression':
      return <LinearRegressionSimulator />;
    case 'multiple-regression':
      return <MultipleRegressionSimulator />;
    case 'gradient-descent':
      return <GradientDescentSimulator />;
    case 'decision-trees':
      return <DecisionTreeSimulator />;
    case 'naive-bayes':
      return <NaiveBayesSimulator />;
    case 'knn':
      return <KnnSimulator />;
    case 'kmeans':
      return <KMeansSimulator />;
    case 'perceptron':
      return <PerceptronSimulator />;
    case 'mlp':
      return <MlpSimulator />;
  }
}
