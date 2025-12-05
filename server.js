const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// In-memory store for users (for demonstration purposes)
let users = [];
const USERS_FILE = path.join(__dirname, 'users.json');

// Load users from file if it exists
if (fs.existsSync(USERS_FILE)) {
    users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
}

// Helper to save users to file
const saveUsers = () => {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
};

// Helper to clamp values between min and max
const clamp = (num, min, max) => {
    return Math.max(min, Math.min(max, num));
};

// Helper to check if a value is finite (using Number.isFinite to avoid recursion)
const isFiniteValue = (value) => {
    return typeof value === 'number' && Number.isFinite(value);
};

// Route for financial health score calculation
app.post('/calculate-score', (req, res) => {
    // Accept both camelCase and hyphenated field names from frontend
    const ageStr = req.body.age || req.body['age'] || 0;
    const monthlyIncomeStr = req.body['monthly-income'] || req.body.monthlyIncome || 0;
    const monthlyExpenseStr = req.body['monthly-expense'] || req.body.monthlyExpense || 0;
    const totalOutstandingLoanStr = req.body['total-outstanding-loan'] || req.body.totalOutstandingLoan || 0;
    const emiAmountStr = req.body['emi-amount'] || req.body.emiAmount || 0;
    const equityInvestmentStr = req.body['equity-investment'] || req.body.equityInvestment || 0;
    const debtInvestmentStr = req.body['debt-investment'] || req.body.debtInvestment || 0;
    const assetsValueStr = req.body['assets-value'] || req.body.assetsValue || 0;
    const carGoalStr = req.body['car-goal'] || req.body.carGoal || 0;
    const homeGoalStr = req.body['home-goal'] || req.body.homeGoal || 0;
    const otherGoalStr = req.body['other-goal'] || req.body.otherGoal || 0;
    const retirementGoalStr = req.body['retirement-goal'] || req.body.retirementGoal || 0;
    const retirementAgeStr = req.body['retirement-age'] || req.body.retirementAge || 0;
    const lifeExpectancyStr = req.body['life-expectancy'] || req.body.lifeExpectancy || 0;

    // Parse all numerical values, defaulting to 0 if not provided or invalid
    const age = parseInt(ageStr) || 0;
    const A = parseFloat(monthlyIncomeStr) || 0;   // monthly income
    const B = parseFloat(monthlyExpenseStr) || 0; // monthly expense
    const L = parseFloat(totalOutstandingLoanStr) || 0;
    const E = parseFloat(emiAmountStr) || 0;
    const Eq = parseFloat(equityInvestmentStr) || 0;
    const Di = parseFloat(debtInvestmentStr) || 0;
    const As = parseFloat(assetsValueStr) || 0;
    const Gcar = parseFloat(carGoalStr) || 0;
    const Ghome = parseFloat(homeGoalStr) || 0;
    const Gother = parseFloat(otherGoalStr) || 0;
    const Gret = parseFloat(retirementGoalStr) || 0;
    const Rage = parseInt(retirementAgeStr) || 0;
    const LifeExp = parseInt(lifeExpectancyStr) || 0;

    // Derived values
    const S = Math.max(0, A - B);        // monthly savings
    const Ann = 12 * A;                   // annual income
    const Liquid = Di + As;               // liquid assets assumption
    const NW = Eq + Di + As - L;          // net worth
    const Mem = (B > 0) ? (Liquid / B) : Number.POSITIVE_INFINITY; // emergency months
    const Gsum = Gcar + Ghome + Gother;
    const Rgoal = (Gsum > 0) ? (Liquid / Gsum) : 1;
    const Rret = (Gret > 0) ? (NW / Gret) : 1;
    const YretRaw = Rage - age;
    const Yret = Math.max(0, YretRaw);
    const DTI = (A > 0) ? (E / A) : Number.POSITIVE_INFINITY;
    const ER = (A > 0) ? (B / A) : Number.POSITIVE_INFINITY;
    const SR = (A > 0) ? (S / A) * 100 : 0; // percent

    // Sub-scores (0-100)
    // SRS
    let SRS;
    if (SR >= 20) SRS = 100;
    else if (SR >= 10) SRS = 50 + 5 * (SR - 10);
    else SRS = 5 * SR;
    SRS = clamp(SRS, 0, 100);

    // ERS
    let ERS;
    if (ER <= 0.6) ERS = 100;
    else if (ER <= 0.8) ERS = 100 - 200 * (ER - 0.6);
    else ERS = Math.max(0, 60 - 200 * (ER - 0.8));
    ERS = clamp(ERS, 0, 100);

    // EFS
    let EFS;
    if (!Number.isFinite(Mem)) EFS = 100; // no expenses -> treated as fully covered
    else if (Mem >= 6) EFS = 100;
    else if (Mem >= 3) EFS = (Mem / 6) * 100;
    else EFS = (Mem / 3) * 50;
    EFS = clamp(EFS, 0, 100);

    // DIS
    let DIS;
    if (DTI <= 0.3) DIS = 100;
    else if (DTI <= 0.6) DIS = 100 - 200 * (DTI - 0.3);
    else DIS = Math.max(0, 40 - 200 * (DTI - 0.6));
    DIS = clamp(DIS, 0, 100);

    // NWS
    const rNW = (Ann > 0) ? (NW / Ann) : 0;
    let NWS;
    if (rNW >= 5) NWS = 100;
    else if (rNW >= 1) NWS = (rNW / 5) * 100;
    else NWS = 20 * rNW;
    NWS = clamp(NWS, 0, 100);

    // GCS
    let GCS = (Gsum === 0) ? 100 : clamp(Math.min(1, Rgoal) * 100, 0, 100);

    // RPS (retirement)
    const BaseRet = clamp(Math.min(1, Rret) * 100, 0, 100);
    let Tadj;
    if (Yret >= 20) Tadj = 1;
    else Tadj = 0.5 + 0.5 * (Yret / 20);
    let RPS = BaseRet * Tadj;
    RPS = clamp(RPS, 0, 100);

    // Weights (sum to 1)
    const w = {
      SRS: 0.15,
      ERS: 0.10,
      EFS: 0.15,
      DIS: 0.20,
      NWS: 0.15,
      GCS: 0.15,
      RPS: 0.10
    };

    const WS = w.SRS * SRS + w.ERS * ERS + w.EFS * EFS + w.DIS * DIS + w.NWS * NWS + w.GCS * GCS + w.RPS * RPS;
    
    // Ensure WS is valid
    const validWS = Number.isFinite(WS) ? Math.max(0, Math.min(100, WS)) : 0;
    
    const finHealth = 300 + (validWS / 100) * 600; // scale to 300-900
    const finHealthRounded = Math.round(finHealth);
    
    // Ensure score is in valid range
    const finalScore = Math.max(300, Math.min(900, finHealthRounded));

    // Category for categoryFromScore
    let category;
    if (finalScore >= 781) category = 'Excellent';
    else if (finalScore >= 661) category = 'Very Good';
    else if (finalScore >= 541) category = 'Good';
    else if (finalScore >= 421) category = 'Average';
    else category = 'Poor';
    
    // Debug logging
    console.log('Score Calculation:', {
        SRS, ERS, EFS, DIS, NWS, GCS, RPS,
        WS: validWS,
        finHealth: finalScore,
        category
    });

    // Suggestions based on sub-scores (simplified example)
    let suggestions = [];
    if (SRS < 50) suggestions.push('Consider increasing your monthly savings rate to improve your financial health.');
    if (ERS > 70) suggestions.push('Review your monthly expenses to find areas for reduction.');
    if (EFS < 50) suggestions.push('Build up your emergency fund to cover at least 3-6 months of expenses.');
    if (DIS > 70) suggestions.push('Focus on reducing your debt-to-income ratio by paying down loans.');
    if (NWS < 50) suggestions.push('Work on increasing your net worth through savings and investments.');
    if (GCS < 50) suggestions.push('Develop a clear plan and increase savings to meet your financial goals.');
    if (RPS < 50) suggestions.push('Start or enhance your retirement planning to secure your future.');
    if (suggestions.length === 0) suggestions.push('You are doing great! Keep up the excellent financial habits.');

    // Pie Chart Data Generation (remains similar, but use new variables)
    let pieChartData = {
        labels: [],
        data: []
    };

    pieChartData.labels = ['Monthly Income', 'Monthly Expense', 'Loan EMI', 'Net Savings'];
    pieChartData.data = [
        A,
        B,
        E,
        S
    ];
    pieChartData.data = pieChartData.data.map(d => Math.max(0, d));

    const totalInvestments = Eq + Di + As;
    if (totalInvestments > 0) {
        pieChartData.labels.push('Equity Investment', 'Debt Investment', 'Other Assets');
        pieChartData.data.push(
            Eq,
            Di,
            As
        );
    }

    let filteredLabels = [];
    let filteredData = [];
    for (let i = 0; i < pieChartData.data.length; i++) {
        if (pieChartData.data[i] > 0) {
            filteredLabels.push(pieChartData.labels[i]);
            filteredData.push(pieChartData.data[i]);
        }
    }
    pieChartData.labels = filteredLabels;
    pieChartData.data = filteredData;

    res.json({ 
        score: finalScore, 
        pieChartData, 
        suggestions, 
        category,
        weightedScore: Math.round(validWS * 100) / 100,
        subscores: {
            SRS: Math.round(SRS * 100) / 100,
            ERS: Math.round(ERS * 100) / 100,
            EFS: Math.round(EFS * 100) / 100,
            DIS: Math.round(DIS * 100) / 100,
            NWS: Math.round(NWS * 100) / 100,
            GCS: Math.round(GCS * 100) / 100,
            RPS: Math.round(RPS * 100) / 100
        }
    });
});

// User registration route
app.post('/signup', (req, res) => {
    const { username, password } = req.body;

    if (users.find(u => u.username === username)) {
        return res.status(400).json({ message: 'User already exists' });
    }

    // In a real application, hash the password
    users.push({ username, password }); // Store plaintext for now, but emphasize hashing in a real app
    saveUsers();
    res.status(201).json({ message: 'User registered successfully' });
});

// User login route
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    const user = users.find(u => u.username === username && u.password === password);

    if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json({ message: 'Login successful', user: { username: user.username } });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
