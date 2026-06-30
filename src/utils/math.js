/**
 * Fits a multiple linear regression model:
 * Income = beta0 + beta1 * Age + beta2 * Experience
 * 
 * Using Ordinary Least Squares (OLS) via analytical 3x3 matrix inversion.
 * 
 * @param {Array<{age: number, experience: number, income: number}>} data 
 * @returns {Object} Regression results containing coefficients and fit metrics.
 */
export function fitRegressionModel(data) {
  const N = data.length;

  if (N < 3) {
    return {
      success: false,
      error: "At least 3 data points are required to fit a 3D regression plane.",
      coefficients: { intercept: 0, age: 0, experience: 0 },
      rSquared: 0,
      rmse: 0,
      meanIncome: 0
    };
  }

  // Calculate sums
  let sumAge = 0;
  let sumExp = 0;
  let sumInc = 0;
  let sumAge2 = 0;
  let sumExp2 = 0;
  let sumAgeExp = 0;
  let sumAgeInc = 0;
  let sumExpInc = 0;

  for (let i = 0; i < N; i++) {
    const { age, experience, income } = data[i];
    sumAge += age;
    sumExp += experience;
    sumInc += income;
    sumAge2 += age * age;
    sumExp2 += experience * experience;
    sumAgeExp += age * experience;
    sumAgeInc += age * income;
    sumExpInc += experience * income;
  }

  const meanIncome = sumInc / N;

  // X^T * X matrix elements
  const a11 = N;
  const a12 = sumAge;
  const a13 = sumExp;
  const a22 = sumAge2;
  const a23 = sumAgeExp;
  const a33 = sumExp2;

  // X^T * Y vector elements
  const B0 = sumInc;
  const B1 = sumAgeInc;
  const B2 = sumExpInc;

  // Matrix inverse elements using cofactor method (since X^T * X is symmetric)
  const c11 = a22 * a33 - a23 * a23;
  const c12 = a13 * a23 - a12 * a33;
  const c13 = a12 * a23 - a22 * a13;
  const c22 = a11 * a33 - a13 * a13;
  const c23 = a12 * a13 - a11 * a23;
  const c33 = a11 * a22 - a12 * a12;

  // Determinant
  const det = a11 * c11 + a12 * c12 + a13 * c13;

  if (Math.abs(det) < 1e-5) {
    return {
      success: false,
      error: "Data points are collinear or singular (cannot fit a unique 3D plane). Please add more varied data.",
      coefficients: { intercept: meanIncome, age: 0, experience: 0 },
      rSquared: 0,
      rmse: 0,
      meanIncome
    };
  }

  // Coefficients (beta = A^-1 * B)
  const intercept = (c11 * B0 + c12 * B1 + c13 * B2) / det;
  const ageCoef = (c12 * B0 + c22 * B1 + c23 * B2) / det;
  const expCoef = (c13 * B0 + c23 * B1 + c33 * B2) / det;

  // Calculate R-squared and RMSE
  let ssResiduals = 0;
  let ssTotal = 0;

  for (let i = 0; i < N; i++) {
    const { age, experience, income } = data[i];
    const predicted = intercept + ageCoef * age + expCoef * experience;
    ssResiduals += Math.pow(income - predicted, 2);
    ssTotal += Math.pow(income - meanIncome, 2);
  }

  const rSquared = ssTotal === 0 ? 0 : 1 - (ssResiduals / ssTotal);
  const rmse = Math.sqrt(ssResiduals / N);

  return {
    success: true,
    coefficients: {
      intercept,
      age: ageCoef,
      experience: expCoef
    },
    rSquared,
    rmse,
    meanIncome
  };
}

/**
 * Predicts income based on age, experience and regression coefficients.
 */
export function predictIncome(age, experience, coefficients) {
  const { intercept, age: ageCoef, experience: expCoef } = coefficients;
  return intercept + ageCoef * age + expCoef * experience;
}
