class ChickenCrossGame {
    constructor() {
        this.balance = 1000;
        this.currentBet = 0;
        this.gameActive = false;
        this.chickenPosition = 0; // 0 = start, 5 = finish
        this.multipliers = [1.0, 1.2, 1.6, 2.4, 3.2, 5.0];
        this.vehicles = [];
        this.gameSpeed = 1000; // milliseconds between moves
        this.vehicleSpeed = 2000; // milliseconds for vehicle to cross screen
        
        this.initializeElements();
        this.bindEvents();
        this.updateDisplay();
        this.startVehicleGeneration();
    }

    initializeElements() {
        this.elements = {
            chicken: document.getElementById('chicken'),
            gameBoard: document.getElementById('gameBoard'),
            betAmount: document.getElementById('betAmount'),
            startBtn: document.getElementById('startBtn'),
            cashOutBtn: document.getElementById('cashOutBtn'),
            resetBtn: document.getElementById('resetBtn'),
            gameMessage: document.getElementById('gameMessage'),
            multiplierDisplay: document.getElementById('multiplierDisplay'),
            balanceDisplay: document.getElementById('balanceDisplay'),
            currentBetDisplay: document.getElementById('currentBetDisplay'),
            potentialWinDisplay: document.getElementById('potentialWinDisplay'),
            lanesDisplay: document.getElementById('lanesDisplay')
        };
    }

    bindEvents() {
        this.elements.startBtn.addEventListener('click', () => this.startGame());
        this.elements.cashOutBtn.addEventListener('click', () => this.cashOut());
        this.elements.resetBtn.addEventListener('click', () => this.resetGame());
        this.elements.betAmount.addEventListener('input', () => this.updateDisplay());
    }

    startGame() {
        const betAmount = parseInt(this.elements.betAmount.value);
        
        if (betAmount <= 0 || betAmount > this.balance) {
            this.showMessage('Invalid bet amount!', 'danger');
            return;
        }

        this.currentBet = betAmount;
        this.balance -= betAmount;
        this.gameActive = true;
        this.chickenPosition = 0;
        
        this.elements.startBtn.disabled = true;
        this.elements.cashOutBtn.disabled = false;
        this.elements.betAmount.disabled = true;
        
        this.showMessage('Game started! Click CASH OUT anytime to secure your winnings!', 'info');
        this.updateDisplay();
        
        // Start the chicken's journey
        setTimeout(() => this.moveChicken(), this.gameSpeed);
    }

    moveChicken() {
        if (!this.gameActive) return;

        this.chickenPosition++;
        
        // Move chicken visually
        const chickenElement = this.elements.chicken;
        const newBottom = 20 + (this.chickenPosition * 80);
        chickenElement.style.bottom = newBottom + 'px';
        
        this.updateDisplay();
        
        // Check for collision
        if (this.checkCollision()) {
            this.gameOver(false);
            return;
        }
        
        // Check if reached the end
        if (this.chickenPosition >= 5) {
            this.gameOver(true);
            return;
        }
        
        // Continue moving
        setTimeout(() => this.moveChicken(), this.gameSpeed);
    }

    checkCollision() {
        const chickenLane = this.chickenPosition - 1; // Current lane (0-4)
        if (chickenLane < 0) return false;
        
        // Check if there's a vehicle in the current lane
        const vehiclesInLane = this.vehicles.filter(v => 
            v.lane === chickenLane && 
            v.position > 200 && v.position < 600 // Collision zone
        );
        
        // Random collision chance (simulates timing)
        if (vehiclesInLane.length > 0) {
            return Math.random() < 0.3; // 30% chance of collision when vehicle is present
        }
        
        return false;
    }

    cashOut() {
        if (!this.gameActive) return;
        
        const multiplier = this.multipliers[this.chickenPosition];
        const winAmount = Math.floor(this.currentBet * multiplier);
        
        this.balance += winAmount;
        this.gameActive = false;
        
        this.showMessage(`Congratulations! You won ${winAmount} coins with ${multiplier}x multiplier!`, 'success');
        this.resetGameState();
        this.updateDisplay();
    }

    gameOver(won) {
        this.gameActive = false;
        
        if (won) {
            // Auto cash out at maximum multiplier
            const winAmount = Math.floor(this.currentBet * this.multipliers[5]);
            this.balance += winAmount;
            this.showMessage(`Amazing! You crossed all lanes and won ${winAmount} coins!`, 'success');
        } else {
            this.showMessage('Oh no! The chicken got hit by traffic. Better luck next time!', 'danger');
        }
        
        this.resetGameState();
        this.updateDisplay();
    }

    resetGameState() {
        this.elements.startBtn.disabled = false;
        this.elements.cashOutBtn.disabled = true;
        this.elements.betAmount.disabled = false;
        this.currentBet = 0;
        this.chickenPosition = 0;
        
        // Reset chicken position
        this.elements.chicken.style.bottom = '20px';
    }

    resetGame() {
        this.balance = 1000;
        this.resetGameState();
        this.showMessage('Game reset! Ready for a new adventure!', 'info');
        this.updateDisplay();
    }

    updateDisplay() {
        const betAmount = parseInt(this.elements.betAmount.value) || 0;
        const currentMultiplier = this.multipliers[this.chickenPosition];
        const potentialWin = this.gameActive ? Math.floor(this.currentBet * currentMultiplier) : Math.floor(betAmount * this.multipliers[0]);
        
        this.elements.balanceDisplay.textContent = this.balance;
        this.elements.currentBetDisplay.textContent = this.currentBet;
        this.elements.potentialWinDisplay.textContent = potentialWin;
        this.elements.lanesDisplay.textContent = `${this.chickenPosition}/5`;
        this.elements.multiplierDisplay.textContent = currentMultiplier.toFixed(2) + 'x';
    }

    showMessage(text, type) {
        const messageElement = this.elements.gameMessage;
        messageElement.textContent = text;
        messageElement.className = `game-message message-${type}`;
    }

    // Vehicle generation system
    startVehicleGeneration() {
        setInterval(() => {
            if (Math.random() < 0.7) { // 70% chance to spawn vehicle
                this.spawnVehicle();
            }
        }, 1500);
        
        // Update vehicle positions
        setInterval(() => {
            this.updateVehicles();
        }, 50);
    }

    spawnVehicle() {
        const lane = Math.floor(Math.random() * 5);
        const vehicleTypes = ['car', 'truck', 'police'];
        const type = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
        const direction = Math.random() < 0.5 ? 'left' : 'right';
        
        const vehicle = {
            id: Date.now() + Math.random(),
            lane: lane,
            position: direction === 'left' ? -80 : window.innerWidth + 80,
            direction: direction,
            type: type,
            element: this.createVehicleElement(type, lane, direction === 'left' ? -80 : window.innerWidth + 80)
        };
        
        this.vehicles.push(vehicle);
        this.elements.gameBoard.appendChild(vehicle.element);
    }

    createVehicleElement(type, lane, position) {
        const vehicle = document.createElement('div');
        vehicle.className = `vehicle ${type}`;
        vehicle.style.top = (lane * 80 + 25) + 'px';
        vehicle.style.left = position + 'px';
        return vehicle;
    }

    updateVehicles() {
        this.vehicles = this.vehicles.filter(vehicle => {
            const speed = vehicle.direction === 'left' ? 3 : -3;
            vehicle.position += speed;
            vehicle.element.style.left = vehicle.position + 'px';
            
            // Remove vehicles that are off screen
            if (vehicle.position < -100 || vehicle.position > window.innerWidth + 100) {
                vehicle.element.remove();
                return false;
            }
            
            return true;
        });
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ChickenCrossGame();
});
