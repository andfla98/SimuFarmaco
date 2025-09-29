// Quiz Application JavaScript

class QuizApp {
    constructor() {
        this.questions = [];
        this.currentQuestionIndex = 0;
        this.userAnswers = [];
        this.score = 0;
        this.isQuizActive = false;
        this.selectedQuestions = [];
        
        this.initializeElements();
        this.loadQuestions();
        this.setupEventListeners();
        this.setupNavigation();
    }

    initializeElements() {
        // Navigation elements
        this.navButtons = document.querySelectorAll('.nav-btn');
        this.contentSections = document.querySelectorAll('.content-section');
        
        // Quiz elements
        this.startQuizBtn = document.getElementById('start-quiz');
        this.restartQuizBtn = document.getElementById('restart-quiz');
        this.quizContent = document.getElementById('quiz-content');
        this.quizResults = document.getElementById('quiz-results');
        
        // Question elements
        this.currentQuestionSpan = document.getElementById('current-question');
        this.totalQuestionsSpan = document.getElementById('total-questions');
        this.scoreSpan = document.getElementById('score');
        this.progressFill = document.getElementById('progress-fill');
        this.questionTopic = document.getElementById('question-topic');
        this.questionText = document.getElementById('question-text');
        this.optionsContainer = document.getElementById('options-container');
        
        // Navigation buttons
        this.prevQuestionBtn = document.getElementById('prev-question');
        this.nextQuestionBtn = document.getElementById('next-question');
        this.finishQuizBtn = document.getElementById('finish-quiz');
        
        // Results elements
        this.finalScore = document.getElementById('final-score');
        this.correctAnswers = document.getElementById('correct-answers');
        this.wrongAnswers = document.getElementById('wrong-answers');
        this.percentage = document.getElementById('percentage');
        this.performanceMessage = document.getElementById('performance-message');
    }

    async loadQuestions() {
        try {
            const response = await fetch('questions.json');
            this.questions = await response.json();
            console.log(`Loaded ${this.questions.length} questions`);
        } catch (error) {
            console.error('Error loading questions:', error);
            // Fallback questions if JSON fails to load
            this.questions = this.getFallbackQuestions();
        }
    }

    getFallbackQuestions() {
        return [
            {
                topic: "Dose e Dosagem",
                question: "Qual a diferença entre Dose e Dosagem em farmacologia?",
                options: [
                    "Dose é a frequência de administração e Dosagem é a quantidade de medicamento.",
                    "Dose é a quantidade de medicamento e Dosagem inclui a dose, frequência e duração do tratamento.",
                    "Dose é a duração do tratamento e Dosagem é a quantidade de medicamento.",
                    "Não há diferença, são sinônimos."
                ],
                correct_answer: "Dose é a quantidade de medicamento e Dosagem inclui a dose, frequência e duração do tratamento."
            },
            {
                topic: "Farmacodinâmica",
                question: "O que estuda a Farmacodinâmica?",
                options: [
                    "O movimento do medicamento no organismo.",
                    "Os mecanismos de ação dos fármacos e seus efeitos.",
                    "A biotransformação dos medicamentos.",
                    "A excreção dos medicamentos."
                ],
                correct_answer: "Os mecanismos de ação dos fármacos e seus efeitos."
            }
        ];
    }

    setupEventListeners() {
        // Quiz control buttons
        this.startQuizBtn.addEventListener('click', () => this.startQuiz());
        this.restartQuizBtn.addEventListener('click', () => this.restartQuiz());
        
        // Question navigation buttons
        this.prevQuestionBtn.addEventListener('click', () => this.previousQuestion());
        this.nextQuestionBtn.addEventListener('click', () => this.nextQuestion());
        this.finishQuizBtn.addEventListener('click', () => this.finishQuiz());
    }

    setupNavigation() {
        this.navButtons.forEach(button => {
            button.addEventListener('click', () => {
                const targetSection = button.getAttribute('data-section');
                this.showSection(targetSection);
                
                // Update active nav button
                this.navButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
            });
        });
    }

    showSection(sectionName) {
        this.contentSections.forEach(section => {
            section.classList.remove('active');
        });
        
        const targetSection = document.getElementById(sectionName);
        if (targetSection) {
            targetSection.classList.add('active');
        }
    }

    startQuiz() {
        if (this.questions.length === 0) {
            alert('Questões ainda não foram carregadas. Tente novamente em alguns segundos.');
            return;
        }

        this.isQuizActive = true;
        this.currentQuestionIndex = 0;
        this.userAnswers = [];
        this.score = 0;
        
        // Select 60 random questions
        this.selectedQuestions = this.selectRandomQuestions(60);
        
        // Update UI
        this.totalQuestionsSpan.textContent = this.selectedQuestions.length;
        console.log(`Total de questões selecionadas para o quiz: ${this.selectedQuestions.length}`);
        this.scoreSpan.textContent = '0';
        
        // Show quiz content and hide start button
        this.startQuizBtn.style.display = 'none';
        this.restartQuizBtn.style.display = 'inline-flex';
        this.quizContent.style.display = 'block';
        this.quizResults.style.display = 'none';
        
        // Load first question
        this.loadQuestion();
    }

    selectRandomQuestions(count) {
        const shuffled = [...this.questions].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, Math.min(count, this.questions.length));
    }

    restartQuiz() {
        this.isQuizActive = false;
        this.currentQuestionIndex = 0;
        this.userAnswers = [];
        this.score = 0;
        this.selectedQuestions = [];
        
        // Reset UI
        this.startQuizBtn.style.display = 'inline-flex';
        this.restartQuizBtn.style.display = 'none';
        this.quizContent.style.display = 'none';
        this.quizResults.style.display = 'none';
        this.scoreSpan.textContent = '0';
    }

    loadQuestion() {
        if (this.currentQuestionIndex >= this.selectedQuestions.length) {
            this.finishQuiz();
            return;
        }

        const question = this.selectedQuestions[this.currentQuestionIndex];
        
        // Update question info
        this.currentQuestionSpan.textContent = this.currentQuestionIndex + 1;
        this.questionTopic.textContent = question.topic;
        this.questionText.textContent = question.question;
        
        // Update progress bar
        const progress = ((this.currentQuestionIndex + 1) / this.selectedQuestions.length) * 100;
        this.progressFill.style.width = `${progress}%`;
        
        // Remove existing justification
        const existingJustification = document.querySelector('.justification-box');
        if (existingJustification) {
            existingJustification.remove();
        }
        
        // Load options
        this.loadOptions(question);
        
        // Update navigation buttons
        this.updateNavigationButtons();
    }

    loadOptions(question) {
        this.optionsContainer.innerHTML = '';
        
        question.options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'option';
            optionElement.setAttribute('data-option', option);
            
            const letter = String.fromCharCode(65 + index); // A, B, C, D
            
            optionElement.innerHTML = `
                <div class="option-letter">${letter}</div>
                <div class="option-text">${option}</div>
            `;
            
            // Check if this option was previously selected
            const userAnswer = this.userAnswers[this.currentQuestionIndex];
            if (userAnswer === option) {
                optionElement.classList.add('selected');
                
                // If question was already answered, show feedback
                if (userAnswer) {
                    this.showAnswerFeedbackForNavigation(question, userAnswer);
                }
            }
            
            // Only allow clicking if question hasn't been answered yet
            if (!userAnswer) {
                optionElement.addEventListener('click', () => this.selectOption(option, optionElement));
                optionElement.style.pointerEvents = 'auto';
            } else {
                optionElement.style.pointerEvents = 'none';
            }
            
            this.optionsContainer.appendChild(optionElement);
        });
    }

    showAnswerFeedbackForNavigation(question, userAnswer) {
        const isCorrect = userAnswer === question.correct_answer;
        
        // Mark all options with correct/incorrect styling
        this.optionsContainer.querySelectorAll('.option').forEach(opt => {
            const optionText = opt.getAttribute('data-option');
            
            if (optionText === question.correct_answer) {
                opt.classList.add('correct');
            } else if (optionText === userAnswer && !isCorrect) {
                opt.classList.add('incorrect');
            }
        });
        
        // Show justification
        this.showJustification(question.justification, isCorrect);
    }

    selectOption(selectedOption, optionElement) {
        // Remove previous selection
        this.optionsContainer.querySelectorAll('.option').forEach(opt => {
            opt.classList.remove('selected');
        });
        
        // Add selection to clicked option
        optionElement.classList.add('selected');
        
        // Store user answer
        this.userAnswers[this.currentQuestionIndex] = selectedOption;
        
        // Show correct/incorrect feedback and justification
        this.showAnswerFeedback();
        
        // Enable next button
        this.nextQuestionBtn.disabled = false;
        
        // If it's the last question, show finish button
        if (this.currentQuestionIndex === this.selectedQuestions.length - 1) {
            this.nextQuestionBtn.style.display = 'none';
            this.finishQuizBtn.style.display = 'inline-flex';
        }
    }

    showAnswerFeedback() {
        const currentQuestion = this.selectedQuestions[this.currentQuestionIndex];
        const userAnswer = this.userAnswers[this.currentQuestionIndex];
        const isCorrect = userAnswer === currentQuestion.correct_answer;
        
        // Mark all options with correct/incorrect styling
        this.optionsContainer.querySelectorAll('.option').forEach(opt => {
            const optionText = opt.getAttribute('data-option');
            
            if (optionText === currentQuestion.correct_answer) {
                opt.classList.add('correct');
            } else if (optionText === userAnswer && !isCorrect) {
                opt.classList.add('incorrect');
            }
            
            // Disable further clicking
            opt.style.pointerEvents = 'none';
        });
        
        // Show justification
        this.showJustification(currentQuestion.justification, isCorrect);
    }

    showJustification(justification, isCorrect) {
        // Remove existing justification if any
        const existingJustification = document.querySelector('.justification-box');
        if (existingJustification) {
            existingJustification.remove();
        }
        
        // Create justification element
        const justificationBox = document.createElement('div');
        justificationBox.className = `justification-box ${isCorrect ? 'correct' : 'incorrect'}`;
        
        const icon = isCorrect ? '✅' : '❌';
        const title = isCorrect ? 'Resposta Correta!' : 'Resposta Incorreta';
        
        justificationBox.innerHTML = `
            <div class="justification-header">
                <span class="justification-icon">${icon}</span>
                <span class="justification-title">${title}</span>
            </div>
            <div class="justification-text">${justification}</div>
        `;
        
        // Insert after options container
        this.optionsContainer.parentNode.insertBefore(justificationBox, this.optionsContainer.nextSibling);
        
        // Smooth scroll to justification
        setTimeout(() => {
            justificationBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
    }

    updateNavigationButtons() {
        // Previous button
        this.prevQuestionBtn.disabled = this.currentQuestionIndex === 0;
        
        // Next button
        const hasAnswer = this.userAnswers[this.currentQuestionIndex] !== undefined;
        this.nextQuestionBtn.disabled = !hasAnswer;
        
        // Show/hide finish button
        if (this.currentQuestionIndex === this.selectedQuestions.length - 1) {
            this.nextQuestionBtn.style.display = 'none';
            this.finishQuizBtn.style.display = 'inline-flex';
            this.finishQuizBtn.disabled = !hasAnswer;
        } else {
            this.nextQuestionBtn.style.display = 'inline-flex';
            this.finishQuizBtn.style.display = 'none';
        }
    }

    previousQuestion() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            this.loadQuestion();
        }
    }

    nextQuestion() {
        if (this.currentQuestionIndex < this.selectedQuestions.length - 1) {
            this.currentQuestionIndex++;
            this.loadQuestion();
        }
    }

    finishQuiz() {
        this.isQuizActive = false;
        this.calculateScore();
        this.showResults();
    }

    calculateScore() {
        this.score = 0;
        
        this.selectedQuestions.forEach((question, index) => {
            if (this.userAnswers[index] === question.correct_answer) {
                this.score++;
            }
        });
    }

    showResults() {
        // Hide quiz content
        this.quizContent.style.display = 'none';
        
        // Show results
        this.quizResults.style.display = 'block';
        
        // Update score display
        this.finalScore.textContent = this.score;
        this.scoreSpan.textContent = this.score;
        
        // Update statistics
        const totalQuestions = this.selectedQuestions.length;
        const correctCount = this.score;
        const wrongCount = totalQuestions - correctCount;
        const percentageScore = Math.round((correctCount / totalQuestions) * 100);
        
        this.correctAnswers.textContent = correctCount;
        this.wrongAnswers.textContent = wrongCount;
        this.percentage.textContent = `${percentageScore}%`;
        
        // Show performance message
        this.showPerformanceMessage(percentageScore);
        
        // Scroll to results
        this.quizResults.scrollIntoView({ behavior: 'smooth' });
    }

    showPerformanceMessage(percentage) {
        let message = '';
        let className = '';
        
        if (percentage >= 90) {
            message = '🎉 Excelente! Você demonstrou um conhecimento excepcional em farmacologia!';
            className = 'excellent';
        } else if (percentage >= 70) {
            message = '👏 Muito bom! Você tem um bom domínio dos conceitos de farmacologia.';
            className = 'good';
        } else if (percentage >= 50) {
            message = '📚 Razoável. Continue estudando para melhorar seu desempenho.';
            className = 'average';
        } else {
            message = '📖 É recomendável revisar o conteúdo e estudar mais antes de tentar novamente.';
            className = 'poor';
        }
        
        this.performanceMessage.textContent = message;
        this.performanceMessage.className = `performance-message ${className}`;
    }
}

// Utility functions for smooth animations
function animateValue(element, start, end, duration) {
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const current = Math.floor(start + (end - start) * progress);
        element.textContent = current;
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// Add smooth scrolling for better UX
function smoothScrollTo(element) {
    element.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const quizApp = new QuizApp();
    
    // Add some interactive enhancements
    addInteractiveEnhancements();
});

function addInteractiveEnhancements() {
    // Add hover effects to topic cards
    const topicCards = document.querySelectorAll('.topic-card');
    topicCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-4px)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(-2px)';
        });
    });
    
    // Add click animation to buttons
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            // Create ripple effect
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s ease-out;
                pointer-events: none;
            `;
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
    
    // Add CSS for ripple animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            to {
                transform: scale(2);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

// Add keyboard navigation support
document.addEventListener('keydown', (e) => {
    // Only handle keyboard navigation when quiz is active
    const quizContent = document.getElementById('quiz-content');
    if (!quizContent || quizContent.style.display === 'none') return;
    
    switch(e.key) {
        case 'ArrowLeft':
            e.preventDefault();
            const prevBtn = document.getElementById('prev-question');
            if (!prevBtn.disabled) prevBtn.click();
            break;
            
        case 'ArrowRight':
            e.preventDefault();
            const nextBtn = document.getElementById('next-question');
            const finishBtn = document.getElementById('finish-quiz');
            if (nextBtn.style.display !== 'none' && !nextBtn.disabled) {
                nextBtn.click();
            } else if (finishBtn.style.display !== 'none' && !finishBtn.disabled) {
                finishBtn.click();
            }
            break;
            
        case '1':
        case '2':
        case '3':
        case '4':
            e.preventDefault();
            const optionIndex = parseInt(e.key) - 1;
            const options = document.querySelectorAll('.option');
            if (options[optionIndex]) {
                options[optionIndex].click();
            }
            break;
    }
});

// Add accessibility improvements
function addAccessibilityFeatures() {
    // Add ARIA labels and roles
    const quizContainer = document.querySelector('.quiz-container');
    if (quizContainer) {
        quizContainer.setAttribute('role', 'application');
        quizContainer.setAttribute('aria-label', 'Quiz de Farmacologia');
    }
    
    // Add focus management
    const focusableElements = document.querySelectorAll('button, .option');
    focusableElements.forEach(element => {
        element.setAttribute('tabindex', '0');
    });
}

// Call accessibility features when DOM is ready
document.addEventListener('DOMContentLoaded', addAccessibilityFeatures);

// Add print functionality
function printResults() {
    window.print();
}

// Export quiz data (for future enhancements)
function exportQuizData() {
    const data = {
        timestamp: new Date().toISOString(),
        score: quizApp.score,
        totalQuestions: quizApp.selectedQuestions.length,
        percentage: Math.round((quizApp.score / quizApp.selectedQuestions.length) * 100),
        answers: quizApp.userAnswers
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quiz-results-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

