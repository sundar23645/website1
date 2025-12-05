document.addEventListener('DOMContentLoaded', () => {
    console.log('DOMContentLoaded event fired.');
    const path = window.location.pathname;
    console.log('Current path:', path);

    // Helper function to save data to localStorage
    const saveFormData = (formId, data) => {
        localStorage.setItem(formId, JSON.stringify(data));
        console.log(`Saved data for ${formId}:`, data);
    };

    // Helper function to load data from localStorage
    const loadFormData = (formId) => {
        const data = localStorage.getItem(formId);
        console.log(`Loaded data for ${formId}:`, data ? JSON.parse(data) : {});
        return data ? JSON.parse(data) : {};
    };

    // Navigation button logic
    const setupNavigation = (formId, nextPage, prevPage = null) => {
        console.log(`Setting up navigation for formId: ${formId}, nextPage: ${nextPage}, prevPage: ${prevPage}`);
        const nextBtn = document.getElementById('next-btn');
        const prevBtn = document.getElementById('prev-btn');
        const form = document.getElementById(formId);
        console.log('Found nextBtn:', nextBtn);
        console.log('Found prevBtn:', prevBtn);
        console.log('Found form:', form);

        if (form) {
            // Load existing data if available
            const savedData = loadFormData(formId);
            for (const key in savedData) {
                const input = document.getElementById(key);
                if (input) {
                    input.value = savedData[key];
                }
            }
        }

        if (nextBtn) {
            console.log('Attaching click listener to nextBtn.');
            nextBtn.addEventListener('click', (event) => {
                console.log('Next button click event triggered!');
                // Prevent default form submission to handle navigation manually
                event.preventDefault();

                if (form && form.checkValidity()) {
                    console.log('Form is valid. Saving data and navigating...');
                    const formData = {};
                    Array.from(form.elements).forEach(element => {
                        if (element.id && element.value) {
                            formData[element.id] = element.value;
                        }
                    });
                    saveFormData(formId, formData);
                    window.location.href = nextPage;
                } else if (form) {
                    console.log('Form is invalid. Reporting validity.');
                    form.reportValidity(); // Show validation messages
                }
            });
        } else {
            console.warn('Next button not found for form:', formId);
        }

        if (prevBtn) {
            console.log('Attaching click listener to prevBtn.');
            prevBtn.addEventListener('click', () => {
                console.log('Previous button click event triggered!');
                // Save current page data before navigating back
                if (form && form.checkValidity()) {
                    const formData = {};
                    Array.from(form.elements).forEach(element => {
                        if (element.id && element.value) {
                            formData[element.id] = element.value;
                        }
                    });
                    saveFormData(formId, formData);
                }
                window.location.href = prevPage;
            });
        } else {
            console.warn('Previous button not found for form:', formId);
        }
    };

    // Homepage logic (index.html)
    if (path.includes('index.html') || path === '/' || path.endsWith('/')) {
        console.log('On homepage. Setting up Calculate Your Score button and auth forms.');
        
        // Handle "Calculate Your Score" button
        const calculateScoreBtn = document.getElementById('calculate-score-btn');
        if (calculateScoreBtn) {
            console.log('Found Calculate Your Score button. Attaching click listener.');
            calculateScoreBtn.addEventListener('click', () => {
                console.log('Calculate Your Score button clicked. Navigating to personal_details.html');
                window.location.href = 'personal_details.html';
            });
        } else {
            console.warn('Calculate Your Score button not found on homepage.');
        }

        // Handle Login/Sign Up navigation links
        const loginNav = document.querySelector('nav ul li:nth-child(2) a');
        const signupNav = document.querySelector('nav ul li:nth-child(3) a');
        const authFormsSection = document.getElementById('auth-forms');
        const loginSection = document.getElementById('login-section');
        const signupSection = document.getElementById('signup-section');
        const heroSection = document.getElementById('hero');

        if (loginNav && signupNav && authFormsSection && loginSection && signupSection && heroSection) {
            loginNav.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Login nav link clicked.');
                heroSection.style.display = 'none';
                authFormsSection.style.display = 'block';
                loginSection.style.display = 'block';
                signupSection.style.display = 'none';
            });

            signupNav.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Sign Up nav link clicked.');
                heroSection.style.display = 'none';
                authFormsSection.style.display = 'block';
                loginSection.style.display = 'none';
                signupSection.style.display = 'block';
            });

            // Handle Home nav link to show hero again
            const homeNav = document.querySelector('nav ul li:nth-child(1) a');
            if (homeNav) {
                homeNav.addEventListener('click', (e) => {
                    e.preventDefault();
                    console.log('Home nav link clicked.');
                    authFormsSection.style.display = 'none';
                    heroSection.style.display = 'block';
                });
            }
        } else {
            console.warn('Some auth form elements not found on homepage.');
        }
    }
    // Specific page logic
    else if (path.includes('personal_details.html')) {
        console.log('Path includes personal_details.html. Calling setupNavigation.');
        setupNavigation('personal-form', 'income_expense.html');
    } else if (path.includes('income_expense.html')) {
        console.log('Path includes income_expense.html. Calling setupNavigation.');
        setupNavigation('income-expense-form-data', 'loan_details.html', 'personal_details.html');
    } else if (path.includes('loan_details.html')) {
        console.log('Path includes loan_details.html. Calling setupNavigation.');
        setupNavigation('loan-form', 'investment_details.html', 'income_expense.html');
    } else if (path.includes('investment_details.html')) {
        console.log('Path includes investment_details.html. Calling setupNavigation.');
        setupNavigation('investment-form', 'pending_goals.html', 'loan_details.html');
    } else if (path.includes('pending_goals.html')) {
        console.log('Path includes pending_goals.html. Calling setupNavigation.');
        setupNavigation('goals-form', 'retirement_planning.html', 'investment_details.html');
    } else if (path.includes('retirement_planning.html')) {
        console.log('Path includes retirement_planning.html.');
        const retirementForm = document.getElementById('retirement-form');
        const prevBtn = document.getElementById('prev-btn');
        console.log('Found retirementForm:', retirementForm);
        console.log('Found prevBtn on retirement page:', prevBtn);

        if (retirementForm) {
            // Load existing data
            const savedData = loadFormData('retirement-form');
            for (const key in savedData) {
                const input = document.getElementById(key);
                if (input) {
                    input.value = savedData[key];
                }
            }

            console.log('Attaching submit listener to retirementForm.');
            retirementForm.addEventListener('submit', async (event) => {
                event.preventDefault();
                console.log('Retirement form submitted.');

                if (retirementForm.checkValidity()) {
                    console.log('Retirement form is valid. Calculating score...');
                    const retirementData = {};
                    Array.from(retirementForm.elements).forEach(element => {
                        if (element.id && element.value) {
                            retirementData[element.id] = element.value;
                        }
                    });
                    saveFormData('retirement-form', retirementData);

                    // Collect all data from localStorage
                    const allData = {
                        ...loadFormData('personal-form'),
                        ...loadFormData('income-expense-form-data'),
                        ...loadFormData('loan-form'),
                        ...loadFormData('investment-form'),
                        ...loadFormData('goals-form'),
                        ...retirementData,
                    };
                    console.log('All collected data for backend:', allData);

                    try {
                        const response = await fetch('/calculate-score', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify(allData)
                        });

                        const result = await response.json();
                        if (response.ok) {
                            console.log('Score calculation successful:', result);
                            // Save results to localStorage for results.html
                            saveFormData('financialResults', result);
                            window.location.href = 'results.html';
                        } else {
                            console.error('Backend error response:', result);
                            alert(`Error: ${result.message}`);
                        }
                    } catch (error) {
                        console.error('Error during score calculation API call:', error);
                        alert('An error occurred while calculating your score.');
                    }
                } else {
                    console.log('Retirement form is invalid. Reporting validity.');
                    retirementForm.reportValidity();
                }
            });
        }
        if (prevBtn) {
            console.log('Attaching click listener to prevBtn on retirement page.');
            prevBtn.addEventListener('click', () => {
                console.log('Previous button clicked on retirement page.');
                // Save current page data before navigating back
                if (retirementForm && retirementForm.checkValidity()) {
                    const formData = {};
                    Array.from(retirementForm.elements).forEach(element => {
                        if (element.id && element.value) {
                            formData[element.id] = element.value;
                        }
                    });
                    saveFormData('retirement-form', formData);
                }
                window.location.href = 'pending_goals.html';
            });
        } else {
            console.warn('Previous button not found for form on retirement page:', retirementForm ? retirementForm.id : 'N/A');
        }

    } else if (path.includes('results.html')) {
        console.log('Loading results.html logic...');
        const results = loadFormData('financialResults');
        console.log('Financial Results from localStorage:', results);

        if (results && results.score !== undefined) {
            // Score is in 300-900 range, display accordingly
            const scoreElement = document.getElementById('score-value');
            if (scoreElement) {
                const score = Math.round(results.score);
                const category = results.category || 'Unknown';
                scoreElement.innerHTML = `
                    <div style="font-size: 0.6em; color: #BA68C8; margin-bottom: 10px; font-weight: 600;">${category}</div>
                    <div>${score}</div>
                    <div style="font-size: 0.4em; color: #a0a0a0; margin-top: 10px; font-weight: 400;">out of 900</div>
                `;
                console.log('Score value set:', score, 'Category:', category);
            } else {
                console.error('Score value element not found');
            }

            // No gauge chart, so no need for ChartDataLabels registration here

            // Pie Chart (example for investment breakdown)
            const pieChartCtx = document.getElementById('pieChart').getContext('2d');
            console.log('Pie Chart Canvas Context:', pieChartCtx);

            if (pieChartCtx && results.pieChartData && results.pieChartData.labels.length > 0) { // Only create if data exists
                new Chart(pieChartCtx, {
                    type: 'pie',
                    data: {
                        labels: results.pieChartData.labels,
                        datasets: [{
                            data: results.pieChartData.data,
                            backgroundColor: [
                                '#9C27B0', // Deep Purple
                                '#E0BFFF', // Light Purple
                                '#BA68C8', // Medium Purple
                                '#4A148C', // Dark Purple
                                '#BB86FC'  // Another Light Purple
                            ],
                            hoverOffset: 4
                        }]
                    },
                    options: {
                        responsive: true,
                        plugins: {
                            legend: {
                                labels: {
                                    color: '#e0e0e0'
                                }
                            },
                            tooltip: {
                                callbacks: {
                                    label: function(context) {
                                        let label = context.label || '';
                                        if (label) {
                                            label += ': ';
                                        }
                                        if (context.parsed !== null) {
                                            label += new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(context.parsed);
                                        }
                                        return label;
                                    }
                                }
                            }
                        }
                    }
                });
                console.log('Pie Chart created.');
            } else if (pieChartCtx) {
                console.log('No pie chart data available.');
                pieChartCtx.canvas.style.display = 'none'; // Hide canvas if no data
                const pieChartContainer = pieChartCtx.canvas.parentElement;
                if (pieChartContainer) {
                    const noDataMessage = document.createElement('p');
                    noDataMessage.textContent = 'No investment data to display in pie chart.';
                    noDataMessage.style.textAlign = 'center';
                    noDataMessage.style.color = '#e0e0e0';
                    pieChartContainer.appendChild(noDataMessage);
                }
            }

            // Calculate points to next level - score is in 300-900 range
            const score = Math.round(results.score);
            const category = results.category || 'Unknown';
            
            // Define score segments for 300-900 range
            const scoreSegments = [
                { end: 420, label: 'Poor' },
                { end: 540, label: 'Average' },
                { end: 660, label: 'Good' },
                { end: 780, label: 'Very Good' },
                { end: 900, label: 'Excellent' }
            ];

            let pointsToNextLevel = 0;
            let nextLevelText = '';
            let currentSegmentIndex = -1;

            for (let i = 0; i < scoreSegments.length; i++) {
                if (score <= scoreSegments[i].end) {
                    currentSegmentIndex = i;
                    break;
                }
            }

            // If score is higher than all segments, user is at Excellent
            if (score > scoreSegments[scoreSegments.length - 1].end) {
                currentSegmentIndex = scoreSegments.length - 1;
            }

            if (currentSegmentIndex !== -1 && currentSegmentIndex < scoreSegments.length - 1) {
                pointsToNextLevel = scoreSegments[currentSegmentIndex + 1].end - score;
                nextLevelText = `You will need <b>${pointsToNextLevel} points more</b> to reach the '${scoreSegments[currentSegmentIndex + 1].label}' level.`;
            } else if (currentSegmentIndex === scoreSegments.length - 1 || score >= scoreSegments[scoreSegments.length - 1].end) {
                nextLevelText = `Congratulations! You have reached the 'Excellent' level. Keep up the great work!`;
            } else {
                nextLevelText = `Your current category is: <b>${category}</b>.`;
            }
            
            const pointsElement = document.getElementById('points-to-next-level');
            if (pointsElement) {
                pointsElement.innerHTML = nextLevelText;
            } else {
                console.error('Points to next level element not found');
            }


            // Display Suggestions
            const suggestionsList = document.getElementById('suggestions-list');
            console.log('Suggestions data:', results.suggestions);
            if (suggestionsList && results.suggestions && results.suggestions.length > 0) {
                suggestionsList.innerHTML = '';
                results.suggestions.forEach(suggestion => {
                    const li = document.createElement('li');
                    li.textContent = suggestion;
                    suggestionsList.appendChild(li);
                });
                console.log('Suggestions displayed.');
            } else if (suggestionsList) {
                suggestionsList.innerHTML = '<li>No specific suggestions at this time. Keep up the good work!</li>';
                console.log('Default suggestions displayed.');
            } else {
                console.error('Suggestions list element not found.');
            }
        } else {
            console.warn('No financial results found in localStorage. Results:', results);
            const resultsDisplay = document.getElementById('results-display');
            if (resultsDisplay) {
                resultsDisplay.innerHTML = `
                    <h2>No Financial Results Found</h2>
                    <p>Please complete the calculation forms to see your financial health score and suggestions.</p>
                    <button type="button" id="recalculate-btn">Recalculate</button>
                    <button type="button" id="home-from-results-btn">Back to Home</button>
                `;
                console.log('No results message and buttons displayed.');
            } else {
                console.error('Results display element not found.');
            }
        }
        
        // Additional check: if score element exists but is empty, show error
        const scoreElement = document.getElementById('score-value');
        if (scoreElement && !scoreElement.textContent && !scoreElement.innerHTML) {
            console.error('Score element exists but is empty. Results:', results);
            scoreElement.textContent = 'Score calculation error. Please try again.';
            scoreElement.style.color = '#dc3545';
        }

        const recalculateBtn = document.getElementById('recalculate-btn');
        if (recalculateBtn) {
            recalculateBtn.addEventListener('click', () => {
                console.log('Recalculate button clicked.');
                localStorage.removeItem('financialResults'); // Clear results
                localStorage.removeItem('personal-form');
                localStorage.removeItem('income-expense-form-data');
                localStorage.removeItem('loan-form');
                localStorage.removeItem('investment-form');
                localStorage.removeItem('goals-form');
                localStorage.removeItem('retirement-form');
                window.location.href = 'index.html'; // Redirect to home page
            });
        } else {
            console.warn('Recalculate button not found.');
        }
        const homeFromResultsBtn = document.getElementById('home-from-results-btn');
        if (homeFromResultsBtn) {
            homeFromResultsBtn.addEventListener('click', () => {
                console.log('Back to Home button clicked.');
                window.location.href = 'index.html';
            });
        } else {
            console.warn('Back to Home button not found.');
        }
    }

    // Login Form Handling and Signup Form Handling remain the same as before
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const username = loginForm.username.value;
            const password = loginForm.password.value;

            try {
                const response = await fetch('/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ username, password })
                });
                const result = await response.json();
                if (response.ok) {
                    alert(result.message);
                    window.location.href = 'index.html';
                } else {
                    alert(result.message);
                }
            } catch (error) {
                console.error('Error during login:', error);
                alert('An error occurred during login.');
            }
        });
    }

    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const username = signupForm.username.value;
            const password = signupForm.password.value;

            try {
                const response = await fetch('/signup', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ username, password })
                });
                const result = await response.json();
                if (response.ok) {
                    alert(result.message);
                    window.location.href = 'index.html';
                } else {
                    alert(result.message);
                }
            } catch (error) {
                console.error('Error during signup:', error);
                alert('An error occurred during signup.');
            }
        });
    }
});
