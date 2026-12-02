type Detail = {
  explanation: [string, string];
  faqs: [[string, string], [string, string]];
};
const foundations: Detail[] = [
  {
    explanation: [
      "A dataset is a collection of observations. Each row describes one example, while each column records one attribute such as study hours or an exam score. A feature supplies information to a model; a target is the value the model is asked to predict.",
      "The displayed mean is the sum of the selected column divided by the number of included rows. Adding rows can change the mean because each example contributes a value. A mean summarizes one aspect of a column; it does not show its full spread or the relationships between columns.",
    ],
    faqs: [
      [
        "Does a larger dataset always produce a better model?",
        "Not necessarily. Representativeness, measurement quality, and relevance to the task also matter. More examples of the wrong population can still produce a misleading model.",
      ],
      [
        "Is the mean a typical value?",
        "Sometimes. It can be pulled toward extreme values, so compare it with the median and the distribution when values are skewed.",
      ],
    ],
  },
  {
    explanation: [
      "Data can be numeric, categorical, textual, visual, audio, or ordered over time. Each form has structure that can be useful: word order matters in text, neighboring pixels matter in images, and timestamps matter in time series.",
      "Models ultimately operate on numerical representations. The representation should preserve information relevant to the task: for example, a text tokenizer turns text into tokens, while an image may be represented by a grid of color-channel values.",
    ],
    faqs: [
      [
        "Are category labels numbers?",
        "A category can be assigned a numeric code, but that code does not automatically imply a meaningful quantity or ordering.",
      ],
      [
        "Do all models use the same representation?",
        "No. Different models and tasks use different preprocessing, tokenizers, image sizes, sampling rates, and feature representations.",
      ],
    ],
  },
  {
    explanation: [
      "In supervised learning, a training example pairs available input features with a known target. The model learns a mapping from the inputs to a prediction of that target. The same column can be a feature in one task and the target in another.",
      "When selecting inputs, consider whether each value would actually be available at prediction time. A feature derived from the answer or from a later event can leak target information and make evaluation look unrealistically good.",
    ],
    faqs: [
      [
        "Can the target also be an input?",
        "Not for the same prediction in the ordinary supervised setup: giving the model the answer defeats the evaluation. Related past values can be valid inputs when they are known at prediction time.",
      ],
      [
        "Do more features always help?",
        "No. Irrelevant, redundant, unavailable, or misleading features can make a model harder to train or generalize poorly.",
      ],
    ],
  },
  {
    explanation: [
      "A vector stores an ordered set of numbers; here it represents a point or displacement in two dimensions. A matrix transforms that vector. For the matrix shown, the output is (a·x + b·y, d·y).",
      "The matrix columns show where the unit horizontal and vertical vectors move. Combining those transformed basis vectors according to the input coordinates gives the transformed input. Changing signs can reflect a direction, while the off-diagonal value creates a shear.",
    ],
    faqs: [
      [
        "Is every matrix transformation a rotation?",
        "No. Matrices can scale, reflect, shear, project, or combine transformations. Only special matrices represent pure rotations.",
      ],
      [
        "Why are matrices useful in ML?",
        "They let us express many operations on batches of data and model weights compactly, including the transformations inside neural-network layers.",
      ],
    ],
  },
  {
    explanation: [
      "Euclidean distance is the length of the straight line between points. Manhattan distance adds the absolute horizontal and vertical differences. They measure different notions of closeness and can rank neighbors differently.",
      "Cosine similarity compares the directions of vectors from the origin: their dot product divided by their lengths. It ignores positive rescaling of a nonzero vector, whereas distances usually change with magnitude. It is undefined for a zero vector.",
    ],
    faqs: [
      [
        "Which distance should I use?",
        "It depends on the meaning and scale of the features and on the task. Try plausible measures and evaluate their effect rather than assuming one is universally best.",
      ],
      [
        "Why does scaling matter?",
        "A feature with large numeric units can dominate Euclidean or Manhattan distance unless features are appropriately scaled or weighted.",
      ],
    ],
  },
  {
    explanation: [
      "A function assigns an output to each allowed input. This experiment uses f(x) = a·x² + b. The selected dot shows one input and its corresponding output on the curve.",
      "The parameter a scales the squared term and changes whether the parabola opens upward or downward; b shifts the whole curve vertically. In ML, a model is a parameterized function whose parameters are adjusted using data.",
    ],
    faqs: [
      [
        "What happens when a is zero?",
        "The function becomes the constant f(x) = b, so every input produces the same output.",
      ],
      [
        "Are all ML models simple curves?",
        "No. Many use large, complex functions with many inputs and parameters. The input-to-output idea still applies.",
      ],
    ],
  },
  {
    explanation: [
      "A derivative describes the instantaneous rate at which a function changes with its input. For f(x) = x², the tangent slope is 2x: negative to the left of zero, zero at the bottom, and positive to the right.",
      "The secant slope compares outputs at x and x + h: [f(x + h) − f(x)] / h. For this curve it equals 2x + h, approaching the derivative as a nonzero h gets closer to zero.",
    ],
    faqs: [
      [
        "Does a zero derivative always mean a minimum?",
        "No. It can also indicate a maximum or another stationary point. You need more information about the surrounding function.",
      ],
      [
        "Why not set h to zero in the secant formula?",
        "That would divide by zero. The derivative is defined by the limit as h approaches zero, when that limit exists.",
      ],
    ],
  },
  {
    explanation: [
      "A function with several inputs can change in different directions. A partial derivative measures the local change from varying one input while holding the others fixed.",
      "For f(x, y) = x² + y², the gradient is (2x, 2y). The contour rings connect points of equal function value; the gradient is perpendicular to them and points toward the steepest local increase. Moving in the opposite direction is the basic idea behind gradient descent.",
    ],
    faqs: [
      [
        "Is the gradient always a single number?",
        "Only for a function of one input. With multiple inputs it is a vector containing one partial derivative per input.",
      ],
      [
        "Why is the gradient zero at the center?",
        "Both partial derivatives are zero at (0, 0), the minimum of this particular surface.",
      ],
    ],
  },
  {
    explanation: [
      "A probability distribution describes how probability is assigned to possible outcomes. In a Bernoulli distribution there are two discrete outcomes; the two probabilities sum to one.",
      "Normal and uniform examples here are continuous. Their vertical axis is probability density, not the probability of one exact point. Probability over an interval is the area under the curve across that interval; total area is one.",
    ],
    faqs: [
      [
        "Can a density be greater than one?",
        "Yes. Density is not itself a probability; probabilities come from areas over intervals and remain between zero and one.",
      ],
      [
        "What does the parameter change here?",
        "It changes the normal standard deviation, the uniform half-width, or half the parameter value as the Bernoulli probability, depending on the selected distribution.",
      ],
    ],
  },
  {
    explanation: [
      "A sample is a subset of observations drawn from a population. Because a different sample generally contains different observations, its mean can differ from the population mean even if the sampling process is unbiased.",
      "Here the population is normal with mean 0 and standard deviation 1. For independent observations, the standard error of the sample mean is 1/√n. Larger samples reduce typical sampling variation, but a particular sample can still be unusually far from the population mean.",
    ],
    faqs: [
      [
        "Is standard error the spread of the observations?",
        "No. It describes the sampling variability of an estimator such as the mean; the standard deviation describes the spread of individual values.",
      ],
      [
        "Does a smaller standard error remove bias?",
        "No. Increasing sample size reduces sampling variability but does not automatically correct a biased sampling method or measurement process.",
      ],
    ],
  },
  {
    explanation: [
      "Correlation describes a statistical relationship between variables; it does not by itself reveal why they move together. In this simulation, a hidden variable Z influences both X and Y, creating an association without any direct X-to-Y effect.",
      "Moving the common-cause control changes the strength of those influences. Real causal questions require assumptions and suitable evidence, such as a well-designed randomized experiment or a carefully justified observational design.",
    ],
    faqs: [
      [
        "Does correlation prove there is no causal relationship?",
        "No. Correlation alone establishes neither the presence nor the absence of a causal effect.",
      ],
      [
        "Does zero correlation mean variables are independent?",
        "Not in general. Pearson correlation measures linear association; variables can have a nonlinear relationship and still have zero correlation.",
      ],
    ],
  },
];
const learning: Detail[] = [
  {
    explanation: [
      "A line predicts y = slope × x + intercept. The slope controls how much the prediction changes as x increases; the intercept is the prediction when x is zero.",
      "Each dotted vertical segment is a residual: observed value minus prediction. Mean squared error (MSE) averages the squares of these residuals. A training step uses the gradient of MSE to adjust both parameters, usually reducing the error for a suitable step size.",
    ],
    faqs: [
      [
        "Why square the errors?",
        "Squaring makes positive and negative errors contribute positively and penalizes large errors more strongly. Other losses may be preferable when robustness or a different objective matters.",
      ],
      [
        "Does the lowest training error guarantee a good model?",
        "No. A line may not capture the true pattern, and performance on unseen data is needed to assess generalization.",
      ],
    ],
  },
  {
    explanation: [
      "A loss assigns a numeric penalty to a prediction. Here a single prediction is compared with several observed values. Mean absolute error averages |prediction − value|, while mean squared error averages the squared differences.",
      "Squaring makes a large error contribute much more than a small one. Consequently, an extreme observation can move the minimum of squared loss more than it moves the minimum of absolute loss.",
    ],
    faqs: [
      [
        "Are the two loss values directly comparable?",
        "Their units differ: absolute error uses the original units, whereas squared error uses squared units. Compare predictions within the same loss rather than treating their raw numbers as equivalent.",
      ],
      [
        "Which loss should I choose?",
        "It depends on the cost of mistakes and sensitivity to outliers. Squared loss penalizes large errors strongly; absolute loss is more resistant to extremes.",
      ],
    ],
  },
  {
    explanation: [
      "Gradient descent updates a parameter in the direction opposite the derivative of the loss. In this example the loss is (parameter − 1)², so its derivative is 2(parameter − 1).",
      "Each step subtracts a fraction of that derivative. The plotted path shows successive parameter values on the loss curve. This simple curve has one global minimum, unlike many more complicated model objectives.",
    ],
    faqs: [
      [
        "Does gradient descent always find the global minimum?",
        "No. Its behavior depends on the objective, initialization, step size, and optimization method. More complex losses can have difficult terrain.",
      ],
      [
        "Why do steps get smaller near the minimum?",
        "For this quadratic, the derivative approaches zero near the minimum, so a fixed learning rate multiplies a smaller gradient.",
      ],
    ],
  },
  {
    explanation: [
      "The learning rate determines how far an optimizer moves per unit of gradient. On the quadratic shown, the update is parameter ← parameter − learning rate × 2(parameter − 1).",
      "For this particular objective, rates between 0 and 1 converge; rates above 0.5 alternate around the optimum, and a rate of 1 oscillates without shrinking. Rates above 1 diverge. These exact boundaries do not apply to every model or loss.",
    ],
    faqs: [
      [
        "Is a larger learning rate always faster?",
        "No. It can overshoot or diverge. Even a rate that works early in training may not be ideal later.",
      ],
      [
        "Can training use a changing learning rate?",
        "Yes. Learning-rate schedules and adaptive optimizers change update behavior over time, though they still require careful tuning.",
      ],
    ],
  },
  {
    explanation: [
      "A full-batch gradient averages contributions from all training examples. A mini-batch gradient uses a subset, so its update is an estimate of the full-data gradient. A batch of one is a stochastic update.",
      "Different batches can point in slightly different directions. Larger batches often reduce that sampling noise per update, but computational cost and the number of updates per pass also matter. This deterministic sample sequence makes the comparison reproducible.",
    ],
    faqs: [
      [
        "Does a noisy gradient mean training is broken?",
        "No. Mini-batch noise is normal and can help exploration, though excessive noise or an unsuitable learning rate can make convergence difficult.",
      ],
      [
        "Is a larger batch always better?",
        "No. Batch size affects compute, update frequency, memory, and optimization. The best choice depends on the model and hardware.",
      ],
    ],
  },
  {
    explanation: [
      "The training split is used to fit model parameters. The validation split provides feedback for choices such as model complexity. A separate test split estimates final performance after those choices are fixed.",
      "The plotted points show the split used in this small synthetic example. Repeatedly choosing a model after inspecting its test performance turns the test set into another validation set and makes its estimate optimistic.",
    ],
    faqs: [
      [
        "Can I train on all the data eventually?",
        "After model choices are fixed, practitioners may retrain on training plus validation data and evaluate once on a still-untouched test set.",
      ],
      [
        "Should splits always be random?",
        "No. Time-ordered, grouped, or dependent data often need chronological or group-aware splitting to avoid leakage.",
      ],
    ],
  },
  {
    explanation: [
      "Underfitting occurs when a model cannot capture important structure in the data. Overfitting occurs when it adapts too closely to the training sample, including noise, and does not generalize as well.",
      "In this experiment, increasing the number of basis components gives the model more flexibility. Compare training and test error as complexity changes. The best setting depends on the sample and noise, not simply on how closely the line follows training points.",
    ],
    faqs: [
      [
        "Does a low training error mean overfitting?",
        "Not by itself. Overfitting concerns poor generalization relative to training performance; compare with appropriately held-out data.",
      ],
      [
        "How can overfitting be reduced?",
        "Possible approaches include more representative data, simpler models, regularization, and carefully chosen validation procedures.",
      ],
    ],
  },
  {
    explanation: [
      "Bias describes systematic error in the average prediction across possible training samples. Variance describes how much the prediction changes when the training sample changes. Both can contribute to prediction error, along with irreducible noise.",
      "Each fitted curve here comes from a different noisy dataset. A rigid model may consistently miss the true curve; a flexible one can follow individual samples more closely and vary more between fits. The pattern depends on the data and model family.",
    ],
    faqs: [
      [
        "Does bias mean unfairness here?",
        "Not in this statistical sense. Statistical bias means a systematic difference from a target; fairness discussions use the word in other ways.",
      ],
      [
        "Can both bias and variance be low?",
        "They can sometimes be reduced together, for example with more informative data or a better model. The tradeoff is a useful guide, not an absolute law.",
      ],
    ],
  },
  {
    explanation: [
      "Regularization modifies training to discourage certain solutions. Ridge regression adds a penalty proportional to the squared size of non-intercept coefficients, trading some training fit for smaller coefficients.",
      "In this experiment, increasing penalty strength shrinks the coefficients of the basis functions. This can reduce sensitivity to noise, but a penalty that is too strong may also suppress genuine patterns and cause underfitting.",
    ],
    faqs: [
      [
        "Does ridge force coefficients exactly to zero?",
        "Typically no. Ridge shrinks coefficients continuously; lasso can set some coefficients exactly to zero.",
      ],
      [
        "Should I scale features before regularizing?",
        "Often yes: a penalty depends on coefficient scale, so inconsistent feature scales can result in uneven penalization. Fit scaling on training data only.",
      ],
    ],
  },
  {
    explanation: [
      "Data leakage happens when information unavailable at prediction time, or information from held-out data, influences training or model selection. It makes measured performance look better than performance on truly new cases.",
      "This intentionally extreme demonstration copies some test labels into predictions. The reported test error improves, while error on a separate fresh set still reflects the original model. Real leakage is often subtler, such as preprocessing before splitting or using future information.",
    ],
    faqs: [
      [
        "Can validation data leak too?",
        "Yes. Repeatedly tuning against one validation set can overfit model choices to it, and preprocessing can leak information across any split.",
      ],
      [
        "How can I prevent leakage?",
        "Split before fitting preprocessing, keep related groups or future observations separate where appropriate, and use only information available at prediction time.",
      ],
    ],
  },
  {
    explanation: [
      "A learning curve plots model performance as the amount of training data changes. Here each point fits a fresh model using a different number of training examples and evaluates it on both training and test data.",
      "A large gap can suggest overfitting; high errors on both sets can indicate insufficient fit. Curves are diagnostics rather than proofs: their interpretation also depends on noise, dataset representativeness, and the model.",
    ],
    faqs: [
      [
        "Will adding data always improve test error?",
        "Not for every small sample or every dataset. More representative data often helps, but a particular curve can fluctuate.",
      ],
      [
        "Why can training error rise with more data?",
        "A model may fit a small sample unusually well; a larger sample imposes more constraints and can be harder to fit perfectly.",
      ],
    ],
  },
  {
    explanation: [
      "Hyperparameters are settings chosen outside the model-fitting process, such as regularization strength. This experiment compares candidate strengths using training and validation errors.",
      "Choose a candidate using validation results, then reserve test performance for a final assessment. Trying many configurations can overfit the validation set, so a single favorable validation score is not a guarantee of future performance.",
    ],
    faqs: [
      [
        "What is the difference between a parameter and a hyperparameter?",
        "Model parameters are learned during fitting; hyperparameters control aspects of the model or fitting process and are usually selected through validation.",
      ],
      [
        "Why is test error visible here?",
        "It is shown for learning and comparison. In an actual workflow, avoid using it to select the candidate; inspect it only after the choice is fixed.",
      ],
    ],
  },
  {
    explanation: [
      "In k-fold cross-validation, data is divided into k folds. Each fold takes a turn as validation data, while the remaining folds fit the model. The resulting scores summarize sensitivity to the particular held-out partition.",
      "The displayed curve is trained without the selected fold, and the mean combines validation errors from all folds. After using cross-validation to select a model, an independent test set is useful for final evaluation.",
    ],
    faqs: [
      [
        "Does cross-validation eliminate leakage?",
        "No. Any preprocessing must be fitted separately within each training fold; time and group structure also need appropriate split strategies.",
      ],
      [
        "Should I always use more folds?",
        "Not necessarily. More folds can increase computation and change the variability of the estimate. The choice depends on dataset size and structure.",
      ],
    ],
  },
];
const preparation: Detail[] = [
  {
    explanation: [
      "A missing value may reflect a measurement failure, a question someone skipped, or a value that was never applicable. The reason matters: rows with missing values may differ systematically from complete rows.",
      "Dropping rows reduces sample size and can bias results. Mean or median imputation preserves rows but adds estimated values and can reduce apparent variability. In a real workflow, learn fill values from training data and apply them unchanged to validation and test data.",
    ],
    faqs: [
      [
        "Which imputation method is best?",
        "It depends on the missingness mechanism, data, and model. Compare sensible approaches using proper validation rather than assuming one method is always best.",
      ],
      [
        "Does filling a value reveal the true value?",
        "No. It provides a substitute, not a recovered measurement. A missingness indicator can sometimes carry useful information.",
      ],
    ],
  },
  {
    explanation: [
      "The mean adds all values and divides by their count; a single large value can move it substantially. The median is the middle ordered value, so its position is less sensitive to the magnitude of an extreme observation.",
      "An outlier is not automatically a mistake. It might reveal an error, a rare but important event, or a different population. Examine context and consider robust summaries or models before deciding how to handle it.",
    ],
    faqs: [
      [
        "Should I always remove outliers?",
        "No. Removal can erase important cases or bias analysis. Decide using domain context and a documented rule.",
      ],
      [
        "Is the median unaffected by all changes?",
        "No. It is resistant to extreme magnitude changes but can change when enough values or their ranks change.",
      ],
    ],
  },
  {
    explanation: [
      "Distance-based methods can be dominated by a feature with larger numeric units. In the raw view, income is measured in thousands of dollars and age in years; the numeric distance mixes these scales.",
      "Standardization uses (value − training mean) / training standard deviation for each feature. In a difference between two standardized values the means cancel, so the displayed distance divides each feature difference by its training standard deviation. Scaling changes the geometry and may change the nearest neighbor.",
    ],
    faqs: [
      [
        "Is standardization required for every model?",
        "No. Distance-based and many gradient-based models are sensitive to scale, while some tree-based methods are less sensitive. Check the algorithm and task.",
      ],
      [
        "Can I compute scaling statistics using the whole dataset?",
        "For unbiased evaluation, fit them on the training split only, then apply those same statistics to held-out data.",
      ],
    ],
  },
  {
    explanation: [
      "Models need a representation for categorical values. One-hot encoding gives each category an indicator column; a row contains 1 for its category and 0 for the others.",
      "Integer encoding assigns a code to each label. For an unordered category such as color, treating those codes as ordinary numbers can introduce artificial ordering and distances. Some models can handle categorical variables directly or interpret codes differently.",
    ],
    faqs: [
      [
        "When is integer encoding appropriate?",
        "It can be appropriate for genuinely ordered categories or for models explicitly designed to treat codes as categories. It is not automatically suitable as a numeric feature.",
      ],
      [
        "What about a category unseen during training?",
        "The encoder needs an explicit strategy, such as a reserved unknown category or a configured fallback. Define it before deployment.",
      ],
    ],
  },
  {
    explanation: [
      "Feature engineering constructs inputs that expose useful structure. Here the target follows a noiseless quadratic relationship, while a model using only x can fit only a straight line.",
      "Adding x² allows a model that is linear in its coefficients to represent a curved function of x. In this specially constructed example the squared feature matches the generating rule, so the fit is exact; real data may contain noise and unknown relationships.",
    ],
    faqs: [
      [
        "Is a model with x² still linear?",
        "It is linear in its coefficients, although its predictions are nonlinear as a function of the original input x.",
      ],
      [
        "Can engineered features cause overfitting?",
        "Yes. A large collection of flexible features can fit noise. Use held-out evaluation and regularization where appropriate.",
      ],
    ],
  },
  {
    explanation: [
      "Feature selection chooses which inputs to include. An irrelevant feature can accidentally correlate with the training target, particularly in a small sample, even when it has no true effect.",
      "This simulation fits a model on signal alone or signal plus an independently generated noise feature. The training and test errors are calculated from separate samples of the same process. Adding a feature cannot improve generalization reliably just because it improves training fit.",
    ],
    faqs: [
      [
        "Will removing an irrelevant feature always improve test error?",
        "No. Test estimates vary by sample, and removing a weak feature can sometimes help or hurt by chance. Evaluate across suitable splits.",
      ],
      [
        "When should feature selection happen?",
        "Fit the selection procedure inside each training split or cross-validation fold so information from held-out data does not leak into the choice.",
      ],
    ],
  },
  {
    explanation: [
      "A class is imbalanced when some outcomes occur much less often than others. A model that predicts the majority class can achieve high accuracy while detecting few or none of the rare positives.",
      "A threshold turns a score into a class prediction. Lowering it generally catches more positives but can also create more false positives. Precision is TP/(TP+FP), and recall is TP/(TP+FN); each answers a different question.",
    ],
    faqs: [
      [
        "Why can precision be undefined?",
        "If there are no predicted positives, TP + FP is zero, so the precision ratio has no defined value.",
      ],
      [
        "Does this simulation retrain a model as balance changes?",
        "No. It changes the class proportions and threshold using fixed synthetic score distributions, making the evaluation tradeoff easier to isolate.",
      ],
    ],
  },
  {
    explanation: [
      "Data augmentation creates additional training examples by transforming existing ones. For images, examples can include a crop, flip, or rotation, provided the original label still makes sense after the transformation.",
      "The illustration transforms a simple shape and overlays it with the original. In practice, augmentation adds variety but does not create independent source observations. Choose transformations that reflect plausible changes in the application.",
    ],
    faqs: [
      [
        "Is a horizontal flip always safe?",
        "No. It may alter the meaning of text, traffic signs, handedness, or other direction-sensitive labels.",
      ],
      [
        "Should I augment the test set?",
        "Keep final evaluation representative of real usage and do not leak transformed versions of training examples into it. Test-time augmentation is a separate evaluation technique and must be accounted for explicitly.",
      ],
    ],
  },
  {
    explanation: [
      "Distribution shift occurs when the data seen after training differs from the data used for development. Changes may affect inputs, the relationship between inputs and labels, class frequencies, or several of these at once.",
      "Here only the positive-class input distribution moves, while the negative class and decision rule remain fixed. The displayed accuracies compare the same synthetic examples before and after the shift. Different kinds of shift can require different monitoring and responses.",
    ],
    faqs: [
      [
        "Does every shift make performance worse?",
        "No. Some shifts have little effect, and a particular metric may even improve. Measure performance on representative current data when labels are available.",
      ],
      [
        "Can monitoring input distributions prove the model is accurate?",
        "No. Input monitoring can signal change, but it cannot directly measure prediction quality without suitable outcomes or other validation evidence.",
      ],
    ],
  },
];
const regression: Detail[] = [
  {
    explanation: [
      "Multiple linear regression predicts a numerical target using an intercept and one coefficient for each input: ŷ = b₀ + b₁x₁ + b₂x₂. The coefficients are fitted by minimizing the sum of squared training residuals.",
      "The graph shows the fitted plane at the currently selected x₂. Each observed point is adjusted by the fitted x₂ effect to place it on that slice; it is not a raw scatterplot. The prediction changes with either input according to its fitted coefficient.",
    ],
    faqs: [
      [
        "Why is it called linear if there are multiple inputs?",
        "The prediction is linear in the coefficients and is a plane in this two-feature example. Multiple features do not make the model nonlinear.",
      ],
      [
        "Does a fitted coefficient prove a causal effect?",
        "No. Coefficients describe relationships conditional on the included features; confounding, measurement, and model assumptions matter for causal claims.",
      ],
    ],
  },
  {
    explanation: [
      "Polynomial regression adds powers of x as features. Although the resulting curve is nonlinear in x, its coefficients enter the model linearly. Larger degrees let the model represent more complicated shapes.",
      "The noisy training samples are fitted using least squares with a tiny stabilizing penalty. The held-out error compares predictions with a separate grid of the true noiseless curve, so it measures approximation to that curve rather than errors on noisy future observations.",
    ],
    faqs: [
      [
        "Does higher degree always improve test performance?",
        "No. A flexible polynomial can fit training noise and become unstable, especially near boundaries; validation helps assess generalization.",
      ],
      [
        "Why are the test targets noiseless?",
        "The true curve is known in this demonstration, making it possible to isolate how closely the fitted model recovers the underlying relationship.",
      ],
    ],
  },
  {
    explanation: [
      "Ridge adds a penalty proportional to the sum of squared non-intercept coefficients, while lasso penalizes their absolute values. Here both objectives use mean squared error plus the selected penalty.",
      "A stronger penalty shrinks coefficients and may improve generalization when the unregularized fit is sensitive to noise. Lasso can set coefficients exactly to zero; ridge generally shrinks them continuously. The example uses independently generated training and test samples.",
    ],
    faqs: [
      [
        "Should inputs be scaled before regularization?",
        "Often yes: penalties depend on coefficient magnitude, so different feature scales can lead to unequal effective penalties. Fit scaling on the training data.",
      ],
      [
        "Does a zero lasso coefficient prove a feature is irrelevant?",
        "No. Correlation, sampling variation, and penalty strength affect selection; a zero coefficient alone is not a causal or scientific conclusion.",
      ],
    ],
  },
  {
    explanation: [
      "Ordinary least squares minimizes squared residuals, which makes a large vertical error influential. The example adds one adjustable observation and fits a line to all the points.",
      "The Huber loss is quadratic near zero and grows linearly beyond a cutoff, reducing the weight of large residuals. The Huber fit is computed by iteratively reweighted least squares using a fixed cutoff of 0.5.",
    ],
    faqs: [
      [
        "Does Huber remove the outlier?",
        "No. It reduces the influence of large residuals; every observation still contributes to the fit.",
      ],
      [
        "Does Huber solve every kind of outlier?",
        "No. High-leverage points with unusual input values can still be influential. Examine the data and use suitable diagnostics.",
      ],
    ],
  },
  {
    explanation: [
      "A prediction interval targets an individual future observation, combining uncertainty in the fitted mean with the observation's own noise. This is generally wider than a confidence interval for the conditional mean.",
      "The bounds here assume a correct linear model, independent normal errors, and a known noise standard deviation. The multiplier uses the normal distribution; uncertainty grows farther from the training-input center. If the noise standard deviation were estimated, an appropriate t-based interval would be needed under the usual assumptions.",
    ],
    faqs: [
      [
        "Does a 95% interval guarantee the next point is inside?",
        "No. Under the stated assumptions, the procedure covers a future observation in 95% of repeated samples; any one interval can miss.",
      ],
      [
        "Are the intervals reliable far outside the training data?",
        "Not necessarily. The formula widens with distance, but extrapolation can also violate the assumed linear relationship, making the interval misleading.",
      ],
    ],
  },
  {
    explanation: [
      "MAE averages absolute residuals. MSE averages squared residuals, so it gives larger errors more weight; RMSE is the square root of MSE and returns to the target's units.",
      "R² compares squared prediction errors with a baseline that predicts the observed mean for every displayed example. It is 1 for perfect predictions, 0 for the mean baseline, and can be negative when predictions are worse than that baseline.",
    ],
    faqs: [
      [
        "Is R² the square of a correlation in every case?",
        "No. That interpretation has special conditions, such as ordinary least squares with an intercept evaluated on the same data. General test-set R² can be negative.",
      ],
      [
        "Which metric is best?",
        "Choose based on the costs of mistakes and the application. MAE and RMSE emphasize different errors, so reporting both can be useful.",
      ],
    ],
  },
];
const classification: Detail[] = [
  {
    explanation: [
      "A classifier maps inputs to discrete labels. For two numeric inputs, a decision boundary divides the plane into regions assigned different classes. This experiment predicts positive above the adjustable line and negative below it.",
      "The data contains overlapping labels, so a straight line cannot necessarily classify every point correctly. Moving the line changes the predictions and measured accuracy without changing the observations.",
    ],
    faqs: [
      [
        "Is the decision boundary always a line?",
        "No. Some models create curves or more complex regions. A straight boundary is a useful simple example.",
      ],
      [
        "Does high accuracy imply a useful boundary?",
        "Not always. Accuracy hides the types of mistakes and can be misleading when classes are imbalanced or mistakes have different costs.",
      ],
    ],
  },
  {
    explanation: [
      "Logistic regression computes z = weight₁ × x + weight₂ × y + bias, then applies the sigmoid 1/(1 + exp(−z)). The resulting score lies between zero and one and can be interpreted as an estimated class probability when the model is suitable and well calibrated.",
      "At a threshold of 0.5, the decision boundary has z = 0. The controls change coefficients manually; this visualization does not train them. When both weights are zero the prediction is constant, so there is no unique separating line.",
    ],
    faqs: [
      [
        "Why is it called regression if it classifies?",
        "The model regresses a transformed class probability on the inputs; a threshold converts the resulting probability into a class decision.",
      ],
      [
        "Are its probabilities always calibrated?",
        "No. Calibration should be evaluated on suitable held-out data; model misspecification and distribution shift can make probabilities unreliable.",
      ],
    ],
  },
  {
    explanation: [
      "A threshold turns a continuous probability score into a label: this experiment predicts positive when the score is greater than or equal to the threshold. The fixed scores and true labels remain unchanged as you move it.",
      "Raising the threshold generally reduces both true and false positive counts. The right cutoff depends on the application, prevalence, and consequences of mistakes; 0.5 is not automatically best.",
    ],
    faqs: [
      [
        "Does changing the threshold change the model's probabilities?",
        "No. Here it only changes how fixed probabilities are converted into decisions.",
      ],
      [
        "Why can precision be undefined?",
        "If no examples are predicted positive, its denominator is zero. The application displays that case as undefined.",
      ],
    ],
  },
  {
    explanation: [
      "A confusion matrix cross-tabulates actual and predicted labels. True positives and true negatives are correct; false positives are negative examples predicted positive, and false negatives are positives predicted negative.",
      "Rows here represent actual labels and columns represent predictions. Changing the cutoff moves examples between prediction columns while their actual labels remain fixed.",
    ],
    faqs: [
      [
        "Which error is worse?",
        "It depends on the task. Missing a serious case may be more costly in one setting, while a false alarm may be more costly in another.",
      ],
      [
        "Can I compare raw counts across datasets?",
        "Counts depend on sample size and class balance. Rates such as recall and false-positive rate help, but the data context still matters.",
      ],
    ],
  },
  {
    explanation: [
      "Precision = TP/(TP + FP): among positive predictions, how many are correct? Recall = TP/(TP + FN): among actual positives, how many did the classifier find? Both are calculated from the confusion matrix.",
      "Moving the threshold changes which examples count as positive. Recall is non-increasing as the threshold rises on a fixed dataset, while precision can fluctuate rather than changing monotonically.",
    ],
    faqs: [
      [
        "Are precision and recall always a perfect tradeoff?",
        "No. They are often in tension, but precision can rise or fall irregularly as the cutoff moves through finite examples.",
      ],
      [
        "Does high recall mean high accuracy?",
        "Not necessarily. A model that predicts nearly everything positive can achieve high recall while making many false positive errors.",
      ],
    ],
  },
  {
    explanation: [
      "The ROC curve plots true-positive rate (recall) against false-positive rate over varying thresholds. The precision–recall curve instead plots precision against recall, emphasizing the quality and coverage of positive predictions.",
      "The highlighted point corresponds to the chosen threshold. The curves are calculated on one fixed synthetic dataset; the precision–recall curve includes the conventional precision 1, recall 0 endpoint when no examples are predicted positive.",
    ],
    faqs: [
      [
        "Which curve should I use?",
        "Both can be useful. Precision–recall is often informative when the positive class is rare, while ROC shows false-positive and true-positive rates across thresholds.",
      ],
      [
        "Does a curve tell me the best threshold?",
        "No. Choosing an operating point requires costs, constraints, prevalence, and suitable validation data.",
      ],
    ],
  },
  {
    explanation: [
      "Calibration compares predicted probabilities with observed outcome frequencies. For example, among many cases assigned a probability near 0.7, roughly 70% should be positive if those predictions are calibrated.",
      "This experiment groups predictions into bins and plots each bin's mean score against its observed positive fraction. Smaller bins contain fewer cases and are more variable. The synthetic data is generated using the shown probabilities, but finite samples can still deviate from the diagonal.",
    ],
    faqs: [
      [
        "Does calibration mean the classifier is accurate?",
        "Not necessarily. A model can be calibrated but unable to separate positive from negative cases well; discrimination and calibration are different properties.",
      ],
      [
        "Why does changing the number of bins change the plot?",
        "Binning groups observations differently. Small bins can be noisy, while wide bins can hide variation within the bin.",
      ],
    ],
  },
  {
    explanation: [
      "Multiclass classification chooses one of more than two labels. Here each class has a fixed center; the score for a selected point is its negative squared distance from that center divided by temperature.",
      "Softmax exponentiates the scores and normalizes them so the class probabilities sum to one. A higher positive temperature makes the distribution flatter, while the highest-scoring class remains the same except at ties.",
    ],
    faqs: [
      [
        "Do all multiclass classifiers use centers?",
        "No. Centers are a simple illustration. Other models learn linear scores, nonlinear decision boundaries, or entirely different representations.",
      ],
      [
        "Does softmax ensure calibrated probabilities?",
        "No. Normalization makes the values sum to one, but calibration requires separate evaluation and may require adjustment.",
      ],
    ],
  },
  {
    explanation: [
      "A cost-sensitive decision assigns losses to different outcomes. Here total cost is false-negative count times its cost plus false-positive count times its cost; correct predictions have zero cost in this simplified example.",
      "The displayed cheapest threshold is selected from a grid on the same fixed sample being evaluated. It illustrates the tradeoff but can be optimistic; use separate validation and test data to select and evaluate decisions in practice.",
    ],
    faqs: [
      [
        "Will the best threshold always be 0.5?",
        "No. If false negatives and false positives have different costs, a different threshold can be preferable, depending on calibration and the decision context.",
      ],
      [
        "Is the sample's cheapest threshold guaranteed to work in production?",
        "No. Costs, class prevalence, probabilities, and the data distribution can change. Validate and monitor the decision on representative data.",
      ],
    ],
  },
];
const classical: Detail[] = [
  {
    explanation: [
      "k-nearest neighbors compares a query with training examples using a distance measure. The k nearest examples vote; this experiment uses Euclidean distance and breaks ties toward class 0.",
      "Small k can follow individual training points closely, including mislabeled examples. Larger k smooths the regions but may blur important boundaries. Feature scaling can change which points are closest.",
    ],
    faqs: [
      [
        "Does kNN train model weights?",
        "This example stores training examples and calculates neighbors at prediction time; it does not fit parametric weights.",
      ],
      [
        "Why can k = 1 overfit?",
        "A single noisy or unrepresentative example can control the prediction near it. Compare performance on separate data.",
      ],
    ],
  },
  {
    explanation: [
      "A classification tree repeatedly splits examples using a feature and a threshold. This example chooses the split with the largest reduction in weighted Gini impurity, then predicts the majority class in each leaf.",
      "Each axis-aligned split divides a rectangle into smaller regions. Greater depth permits more detailed regions but can also model training noise.",
    ],
    faqs: [
      [
        "What does Gini impurity measure?",
        "It measures class mixing in a node. A node containing only one class has zero Gini impurity.",
      ],
      [
        "Are all tree boundaries axis-aligned?",
        "This standard decision-tree example uses one feature per split. Other tree variants can use more general splits.",
      ],
    ],
  },
  {
    explanation: [
      "Pruning controls tree complexity. This experiment uses a maximum depth as pre-pruning: it stops the tree from growing beyond that limit.",
      "A shallow tree may miss real patterns; a very deep tree may fit noise. Compare training and held-out accuracy, while remembering that one split gives only a noisy estimate.",
    ],
    faqs: [
      [
        "Is a depth limit the only kind of pruning?",
        "No. Post-pruning first grows a tree and then removes branches using a criterion such as cost-complexity.",
      ],
      [
        "Will pruning always improve test accuracy?",
        "No. Too much pruning can underfit. The effect depends on the data and chosen limit.",
      ],
    ],
  },
  {
    explanation: [
      "A random forest combines many decision trees trained on bootstrap samples. At each split this two-feature illustration randomly selects one feature to consider.",
      "Trees vote on the class. Sampling rows and features makes trees less alike, so combining them can reduce variance, although performance depends on the data and hyperparameters.",
    ],
    faqs: [
      [
        "Is a forest just one deep tree?",
        "No. It combines predictions from multiple separately trained trees.",
      ],
      [
        "Do more trees always improve accuracy?",
        "Not for every finite test sample. Additional trees can make the ensemble prediction more stable but increase computation.",
      ],
    ],
  },
  {
    explanation: [
      "Bagging means bootstrap aggregating. Each tree is fitted on a sample drawn with replacement from the training set; some examples can appear more than once while others are omitted.",
      "The trees here use all available features at each split and vote equally. The random-forest experiment adds feature subsampling at each split.",
    ],
    faqs: [
      [
        "Is a bootstrap sample larger than the original dataset?",
        "Here each bootstrap sample has the same number of draws as the original, but repeated draws mean it contains fewer distinct observations.",
      ],
      [
        "Does bagging guarantee better performance?",
        "No. Its benefit depends on how variable and correlated the base models are and on the data.",
      ],
    ],
  },
  {
    explanation: [
      "AdaBoost trains weak classifiers in sequence. After each decision stump, incorrectly classified examples receive greater relative weight; a weighted vote combines the stumps.",
      "A stump is a one-split tree. The algorithm stops early if it cannot find a stump better than chance or finds a perfect split. Noisy labels can attract increasing weight and affect generalization.",
    ],
    faqs: [
      [
        "Are boosting and bagging the same?",
        "No. Bagging fits resampled models independently, while this boosting method trains sequentially using updated example weights.",
      ],
      [
        "Is every boosting algorithm AdaBoost?",
        "No. Gradient boosting and other methods use different objectives and update rules.",
      ],
    ],
  },
  {
    explanation: [
      "A linear support vector machine chooses a separating boundary by balancing weight size against hinge loss. The penalty C controls how much the training hinge loss matters relative to the margin term.",
      "This simulation minimizes the soft-margin objective approximately with batch subgradient updates. The boundary is linear, so it may not capture the curved structure in these data.",
    ],
    faqs: [
      [
        "What is a support vector?",
        "In the standard SVM formulation, examples on or inside the margin can influence the fitted boundary.",
      ],
      [
        "Does a larger C always improve generalization?",
        "No. It puts more emphasis on training violations and can make the fit more sensitive to noise.",
      ],
    ],
  },
  {
    explanation: [
      "A kernel measures similarity between inputs. The radial basis function used here is exp(−γ × squared distance): nearby points are more similar than distant ones.",
      "This lesson uses a kernel perceptron, not a kernel SVM. Larger γ makes similarity decay more quickly with distance, which can create more local and irregular boundaries.",
    ],
    faqs: [
      [
        "Why use a kernel?",
        "It lets an algorithm model nonlinear relationships through similarities without explicitly listing all transformed features.",
      ],
      [
        "Does a larger γ always work better?",
        "No. Very local similarity can fit individual training points without generalizing well.",
      ],
    ],
  },
  {
    explanation: [
      "Gaussian naive Bayes estimates a mean and variance for each feature within each class, then combines Gaussian likelihoods with class priors. It assumes features are independent conditional on class.",
      "Variance smoothing adds a positive value to each estimated variance for stability. Its predictions may be useful even when the independence assumption is imperfect, but probability calibration is not guaranteed.",
    ],
    faqs: [
      [
        "Why is it called naive?",
        "Because the conditional independence assumption is often a simplification of the real relationships among features.",
      ],
      [
        "Is naive Bayes always Gaussian?",
        "No. Other variants use different feature distributions, such as Bernoulli or multinomial models.",
      ],
    ],
  },
  {
    explanation: [
      "The same training points and separate held-out points are used for each selected classifier. A fixed sample sequence makes comparisons reproducible.",
      "Accuracy is one useful measure, but it hides class-specific errors and varies across samples. Use appropriate validation, multiple metrics, and relevant real data before choosing a model.",
    ],
    faqs: [
      [
        "Does the highest accuracy here mean a model is best in general?",
        "No. Results depend on this synthetic dataset, sample, metric, and chosen hyperparameters.",
      ],
      [
        "Why might a simple model perform well?",
        "If its assumptions suit the data or the training set is small, a simpler model can generalize effectively.",
      ],
    ],
  },
];
const unsupervised: Detail[] = [
  {
    explanation: [
      "k-means assigns every point to its nearest center, then moves each nonempty center to the mean of its assigned points. The two steps repeat until assignments stabilize or an iteration limit is reached.",
      "The displayed error is the sum of squared distances to assigned centers. Different initial centers can lead to different local solutions; the deterministic initialization here makes the experiment reproducible.",
    ],
    faqs: [
      [
        "Does k-means always find the best clustering?",
        "No. It can converge to a local optimum, so practitioners often compare multiple initializations.",
      ],
      [
        "What happens to an empty cluster?",
        "This simulation keeps its previous center. Other implementations may reinitialize it.",
      ],
    ],
  },
  {
    explanation: [
      "Within-cluster squared error measures how closely points fit their centers. It cannot increase at the global optimum when more centers are allowed, so minimizing it alone generally favors larger k.",
      "Silhouette compares a point's average distance to its own group with the nearest other group. Its average helps assess separation, but it depends on the distance measure and cluster shape.",
    ],
    faqs: [
      [
        "Does silhouette always identify the true k?",
        "No. Real data may not have a single natural number of clusters, and non-spherical groups can be misleading.",
      ],
      [
        "Why can this experiment's error occasionally increase?",
        "Each k uses a particular deterministic initialization and a finite number of iterations; k-means may reach different local optima.",
      ],
    ],
  },
  {
    explanation: [
      "Agglomerative hierarchical clustering begins with each example in its own group, then repeatedly merges the closest pair of groups.",
      "Average linkage defines group distance as the average distance between all cross-group point pairs. This simulation displays the partition after enough merges to reach the selected count.",
    ],
    faqs: [
      [
        "Can a merged cluster later be split?",
        "Not in this agglomerative procedure. Earlier merges remain part of later clusters.",
      ],
      [
        "Is average linkage the only option?",
        "No. Single, complete, and Ward linkage use different definitions and can yield different hierarchies.",
      ],
    ],
  },
  {
    explanation: [
      "DBSCAN marks a point as core when its radius neighborhood contains at least the minimum number of points, including itself. Connected core points form clusters; reachable non-core points become border points.",
      "Points not assigned to any cluster are shown in gray as noise. The radius and minimum count jointly define density, so a single setting may struggle with groups of differing density.",
    ],
    faqs: [
      [
        "Must I provide the number of clusters?",
        "No. DBSCAN derives a cluster count from the density parameters and data.",
      ],
      [
        "Can a border point be near two clusters?",
        "Yes. Its assigned cluster can depend on traversal order; this example uses a deterministic order.",
      ],
    ],
  },
  {
    explanation: [
      "A Gaussian mixture models data as a weighted combination of probability distributions. Each point has a responsibility for each component rather than a hard membership alone.",
      "Expectation–maximization alternates responsibility calculations with updates to means, variances, and mixture weights. This example uses two spherical components and a small variance floor.",
    ],
    faqs: [
      [
        "Are the component probabilities always certain?",
        "No. They are conditional on the fitted model and can be sensitive to initialization and model assumptions.",
      ],
      [
        "Why are points still colored by one component?",
        "Color displays the component with the highest responsibility; the selected point's two probabilities show the softer assignment.",
      ],
    ],
  },
  {
    explanation: [
      "PCA centers the data and finds orthogonal directions that maximize projected variance. The first principal component corresponds to the largest eigenvalue of the covariance matrix.",
      "The selected line shows a candidate direction; its projected variance is compared with the maximum. A direction and its opposite describe the same PCA axis.",
    ],
    faqs: [
      [
        "Does PCA use target labels?",
        "Standard PCA is unsupervised and does not use target labels.",
      ],
      [
        "Does high variance always mean a feature is useful for prediction?",
        "No. The directions most useful for a particular target need not be those with greatest variance.",
      ],
    ],
  },
  {
    explanation: [
      "Projecting a point onto a line retains only its coordinate along that direction and discards the perpendicular component.",
      "The experiment compares the distance between two points before and after projection. A projection can collapse distinct observations together, so a low-dimensional view may hide structure.",
    ],
    faqs: [
      [
        "Can a projection increase Euclidean distance?",
        "An orthogonal projection onto a unit direction cannot increase it; it retains at most the original distance.",
      ],
      [
        "Is every dimensionality-reduction method linear?",
        "No. Methods such as t-SNE and UMAP use nonlinear constructions and have different interpretation limits.",
      ],
    ],
  },
  {
    explanation: [
      "A distance-based anomaly detector can flag observations far from a reference center. Here the center is the mean of all displayed points, and the slider sets an absolute Euclidean-distance cutoff.",
      "This simple rule can mislabel legitimate members of a distant cluster. Choosing a detector and threshold requires context, representative data, and consideration of the costs of false alarms and missed anomalies.",
    ],
    faqs: [
      [
        "Does an anomaly always mean an error?",
        "No. It may be a rare valid observation or an important event.",
      ],
      [
        "Is the threshold a probability?",
        "No. In this experiment it is a distance in the units of the plotted features.",
      ],
    ],
  },
  {
    explanation: [
      "For A → B, support is P(A and B), confidence is P(B given A), and lift is confidence divided by P(B). Lift compares the rule's confidence with the baseline frequency of B.",
      "Reversing a rule preserves support but generally changes confidence, because the conditioning set changes. This example holds the total counts of A and B fixed while varying their overlap.",
    ],
    faqs: [
      [
        "Does high confidence establish causation?",
        "No. Co-occurrence and conditional frequency do not establish that one item causes another.",
      ],
      [
        "What does lift 1 mean?",
        "It means confidence equals the baseline frequency of the consequent in this sample; it does not by itself prove statistical independence in all contexts.",
      ],
    ],
  },
];
const neural: Detail[] = [
  {
    explanation: [
      "A neuron calculates a weighted sum of inputs and adds a bias. The activation function then transforms the result.",
      "In this example the sigmoid turns the weighted input into a number between zero and one. Changing the weight affects the input's influence; the bias shifts the result.",
    ],
    faqs: [
      [
        "Is a neuron a complete neural network?",
        "It can be a simple model on its own, but networks usually combine many neurons.",
      ],
      [
        "Is a sigmoid output always a calibrated probability?",
        "No. Calibration must be evaluated separately.",
      ],
    ],
  },
  {
    explanation: [
      "An activation function transforms the input to a neuron. Sigmoid is bounded between zero and one, tanh between minus one and one, and ReLU returns zero for negative inputs.",
      "Nonlinear activations allow combinations of layers to represent nonlinear relationships. Without them, a stack of linear layers is equivalent to one linear transformation.",
    ],
    faqs: [
      [
        "Is ReLU differentiable at zero?",
        "Its derivative is not unique there; implementations conventionally choose a value.",
      ],
      [
        "Is one activation best for every task?",
        "No. The choice depends on architecture, output requirements and training behavior.",
      ],
    ],
  },
  {
    explanation: [
      "A hidden layer applies several transformations to an input. This demonstration combines a fixed collection of ReLU activations into one output.",
      "Each neuron can introduce a bend. The weights here are chosen for illustration rather than learned from data.",
    ],
    faqs: [
      [
        "Does more capacity guarantee better predictions?",
        "No. Extra capacity can overfit or make optimization harder.",
      ],
      [
        "Is the illustrated network trained?",
        "No. Its weights and biases are fixed for the demonstration.",
      ],
    ],
  },
  {
    explanation: [
      "A forward pass applies each layer in sequence. The weighted hidden input passes through ReLU, and the output neuron applies sigmoid.",
      "The intermediate values reveal how an input produces a prediction. Training would additionally compute a loss and update the weights.",
    ],
    faqs: [
      [
        "Does a forward pass change weights?",
        "No. Weight updates happen during training after gradients are computed.",
      ],
      ["Why can ReLU output zero?", "It maps negative inputs to zero."],
    ],
  },
  {
    explanation: [
      "Backpropagation applies the chain rule from the loss backward through the network. Each local derivative contributes to the gradient of the loss with respect to a weight.",
      "For input one, sigmoid output y and target t, squared-loss gradient is 2(y−t)y(1−y). Gradient descent subtracts a scaled version of this gradient.",
    ],
    faqs: [
      [
        "Is the gradient itself the update?",
        "No. The optimizer transforms it into an update, often using a learning rate.",
      ],
      [
        "Can the gradient be small when the prediction is wrong?",
        "Yes. Saturated sigmoid outputs can have small derivatives even when prediction error is substantial.",
      ],
    ],
  },
  {
    explanation: [
      "Initialization chooses the starting weights before training. Starting scale affects activations and gradients as they pass through layers.",
      "This illustration multiplies a chosen scale by an input before a sigmoid. Large magnitudes can saturate sigmoid and produce small local derivatives.",
    ],
    faqs: [
      [
        "Are all weights normally initialized identically?",
        "Usually not: identical initialization can prevent neurons from learning distinct features.",
      ],
      [
        "Does this demonstrate a full initialization scheme?",
        "No. It isolates one effect of scale; real schemes account for layer sizes and architecture.",
      ],
    ],
  },
  {
    explanation: [
      "The chain rule multiplies local derivatives as gradients pass through layers. Repeated factors smaller than one shrink; factors larger than one can grow rapidly.",
      "The scalar product here is an illustration. Real neural networks propagate vectors through matrices whose values vary across layers and inputs.",
    ],
    faqs: [
      [
        "Do all deep networks suffer from this equally?",
        "No. Architecture, initialization, normalization and activation choices influence gradient behavior.",
      ],
      [
        "Can gradients explode as well as vanish?",
        "Yes. Repeated amplification can produce very large gradients and unstable updates.",
      ],
    ],
  },
  {
    explanation: [
      "Gradient descent subtracts a scaled gradient. Momentum accumulates previous gradients; RMSProp scales updates using an exponential average of squared gradients; Adam combines moving averages of gradients and squared gradients with bias correction.",
      "This experiment optimizes one quadratic parameter with a fixed learning rate. It uses illustrative fixed hyperparameters, shown below the plot. Comparing their paths here does not establish which optimizer is best for a particular neural network.",
    ],
    faqs: [
      [
        "Does an adaptive optimizer always converge faster?",
        "No. Performance depends on the objective, hyperparameters, model, and data.",
      ],
      [
        "Why does Adam use bias correction?",
        "Its moving averages start at zero, so the correction compensates for their early bias toward zero.",
      ],
    ],
  },
  {
    explanation: [
      "Dropout randomly sets selected activations to zero during training. With inverted dropout, retained activations are divided by the probability of retaining them.",
      "The expectation is preserved over random masks, but any particular mask can change the sum. Dropout is typically disabled for ordinary inference.",
    ],
    faqs: [
      [
        "Are exactly the same number of neurons always dropped?",
        "No. Independent random masks can retain different counts.",
      ],
      [
        "Does this fixed mask sequence represent training a network?",
        "No. It shows the activation transformation only.",
      ],
    ],
  },
  {
    explanation: [
      "Batch normalization computes a mean and variance for a batch, normalizes activations, then applies scale gamma and shift beta.",
      "The example uses a fixed batch and a small epsilon for numerical stability. Training and inference commonly use different statistics.",
    ],
    faqs: [
      [
        "Does batch normalization always output mean zero?",
        "Before scale and shift, the training-batch mean is approximately zero. Learned gamma and beta change the final values.",
      ],
      [
        "What happens at inference?",
        "Common implementations use running estimates accumulated during training.",
      ],
    ],
  },
  {
    explanation: [
      "L2 regularization penalizes large weights. Its gradient adds a term proportional to each penalized weight, pulling it toward zero.",
      "This example minimizes a one-weight quadratic plus an L2 penalty. The reported prediction error excludes the penalty so the two contributions are visible.",
    ],
    faqs: [
      [
        "Does regularization guarantee better test performance?",
        "No. Too much can cause underfitting; select strength using suitable validation.",
      ],
      [
        "Are weight decay and L2 always equivalent?",
        "They coincide for ordinary gradient descent under matching scaling, but can differ with adaptive optimizers.",
      ],
    ],
  },
  {
    explanation: [
      "An embedding is a vector representation of an item. Distances or angles in the space can encode relationships learned from data.",
      "This example uses fixed illustrative vectors and compares their cosine similarity with a movable query. Cosine similarity is undefined when the query is the zero vector.",
    ],
    faqs: [
      [
        "Do these vectors come from a trained model?",
        "No. They are fixed coordinates used to illustrate similarity.",
      ],
      [
        "Does proximity always imply a meaningful relationship?",
        "No. Interpretation depends on how the embedding was learned and evaluated.",
      ],
    ],
  },
  {
    explanation: [
      "An autoencoder has an encoder that compresses an input and a decoder that reconstructs it. Reconstruction error measures how much information is lost for a chosen objective.",
      "This simplified linear example projects a two-dimensional input onto a one-dimensional direction and reconstructs it from that coordinate. The direction is adjusted manually rather than trained.",
    ],
    faqs: [
      [
        "Are autoencoders always linear?",
        "No. Many use nonlinear neural-network encoders and decoders.",
      ],
      [
        "Does a small reconstruction error guarantee useful features?",
        "No. Usefulness depends on the downstream task and how the model was trained.",
      ],
    ],
  },
];
const vision: Detail[] = [
  {
    explanation: [
      "A digital image is an array of pixels, often with red, green and blue values for each pixel. An 8-bit channel commonly ranges from 0 to 255.",
      "Normalizing values to 0–1 divides each channel by 255. Models may use additional preprocessing, different color spaces or different value ranges.",
    ],
    faqs: [
      [
        "Is every image RGB?",
        "No. Images can be grayscale, RGBA, multispectral or use other representations.",
      ],
      [
        "Does this single pixel describe a whole image?",
        "No. A complete image contains a grid of pixels.",
      ],
    ],
  },
  {
    explanation: [
      "A small kernel slides over an image and combines local pixel values using a weighted sum. Edge filters respond to changes in intensity, while averaging filters smooth local variation.",
      "This example uses valid cross-correlation, which is commonly called convolution in deep-learning libraries. It has no padding and uses stride one.",
    ],
    faqs: [
      [
        "Are CNN filters always hand-designed?",
        "No. CNNs typically learn filter weights from training data.",
      ],
      [
        "What changes with padding?",
        "Padding adds values around the image and can preserve spatial dimensions.",
      ],
    ],
  },
  {
    explanation: [
      "A convolutional network repeatedly transforms spatial feature maps. A filter produces a new map, an activation introduces nonlinearity, and pooling can reduce spatial size.",
      "This small pipeline uses one fixed edge filter, ReLU, and a single max-pooling window. Real CNNs have many learned filters and may use different operations.",
    ],
    faqs: [
      [
        "Does pooling have to be used?",
        "No. Some architectures downsample using strided convolutions or other operations.",
      ],
      ["Is this network trained?", "No. The filter is fixed for illustration."],
    ],
  },
  {
    explanation: [
      "A receptive field is the region of the input that can influence a particular activation. With stacked 3×3 stride-one convolutions, its side length grows by two per layer.",
      "This formula ignores padding boundaries, dilation and pooling. Those choices can change the effective input region.",
    ],
    faqs: [
      [
        "Is every pixel in the theoretical receptive field equally influential?",
        "Not necessarily. Learned weights and nonlinearities determine actual influence.",
      ],
      [
        "Does stride change receptive fields?",
        "Yes. Stride and pooling change how receptive fields grow across layers.",
      ],
    ],
  },
  {
    explanation: [
      "Image augmentation applies transformations to produce variations of training examples. Common transformations include flips, crops, rotations and color changes.",
      "A transformation is useful only when it preserves the label for the task. A flipped letter or a rotated sign may change its meaning.",
    ],
    faqs: [
      [
        "Should all images be flipped?",
        "No. Valid transformations depend on the task and data.",
      ],
      [
        "Are augmented copies independent observations?",
        "No. They are derived from existing examples and should not leak across evaluation splits.",
      ],
    ],
  },
  {
    explanation: [
      "Transfer learning starts from a model or representation trained on a source task and adapts it to a target task. One common strategy freezes feature layers and trains a new task head.",
      "Fine-tuning also updates some or all pretrained layers. This diagram illustrates parameter choices; it does not train or compare models.",
    ],
    faqs: [
      [
        "Does transfer learning always improve results?",
        "No. Source-task relevance, data and adaptation choices matter.",
      ],
      [
        "Can only some layers be fine-tuned?",
        "Yes. Partial fine-tuning is a common option.",
      ],
    ],
  },
  {
    explanation: [
      "Object detection predicts object categories and locations, usually using bounding boxes and confidence scores. A threshold can filter out lower-scoring predictions.",
      "The displayed boxes and scores are fixed examples. Real detection pipelines may also use non-maximum suppression to handle overlapping boxes.",
    ],
    faqs: [
      [
        "Does confidence guarantee a correct detection?",
        "No. Scores may be poorly calibrated and should be evaluated on representative data.",
      ],
      [
        "Is non-maximum suppression shown?",
        "No. This example isolates confidence thresholding.",
      ],
    ],
  },
  {
    explanation: [
      "Semantic segmentation assigns a category to each pixel, producing a spatial mask. Whole-image classification instead produces a label for the entire image.",
      "This example thresholds fixed foreground scores. Its whole-image label is derived from the resulting mask, which is an illustration rather than an independent classifier.",
    ],
    faqs: [
      [
        "Is instance segmentation the same as semantic segmentation?",
        "Instance segmentation also distinguishes separate objects of the same class.",
      ],
      [
        "Are the displayed scores produced by a trained network?",
        "No. They are fixed illustrative values.",
      ],
    ],
  },
];
const chapters = {
  foundations,
  learning,
  preparation,
  regression,
  classification,
  classical,
  unsupervised,
  neural,
  vision,
};
export default function LessonDetails({
  chapter,
  index,
}: {
  chapter: keyof typeof chapters;
  index: number;
}) {
  const detail = chapters[chapter][index];
  return (
    <section
      className="lesson-details"
      aria-label="Deeper explanation and frequently asked questions"
    >
      <div className="detail-intro">
        <span className="section-label">GO DEEPER</span>
        <h3>Understanding the concept</h3>
        {detail.explanation.map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>
      <div className="lesson-faq">
        <h3>Frequently asked questions</h3>
        {detail.faqs.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
