class Obstacle {
    constructor(x, y, width, height, speed, type) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.speed = speed;
        this.type = type; // 'block' or 'spike'
        this.passed = false;
    }

    update(baseSpeed, speedMultiplier) {
        this.x -= baseSpeed * speedMultiplier;
    }

    draw(ctx) {
        ctx.fillStyle = '#ff0055'; // Danger color
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ff0055';
        
        if (this.type === 'block') {
            ctx.fillRect(this.x, this.y, this.width, this.height);
        } else if (this.type === 'spike') {
            ctx.beginPath();
            ctx.moveTo(this.x + this.width / 2, this.y); // Top point
            ctx.lineTo(this.x + this.width, this.y + this.height); // Bottom right
            ctx.lineTo(this.x, this.y + this.height); // Bottom left
            ctx.closePath();
            ctx.fill();
        }
        
        ctx.shadowBlur = 0;
    }
}

class ObstacleManager {
    constructor(canvasWidth, canvasHeight, groundY) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.groundY = groundY;
        this.obstacles = [];
        this.spawnTimer = 0;
        this.minSpawnInterval = 60; // frames
        this.maxSpawnInterval = 120; // frames
        this.currentSpawnInterval = 90;
    }

    reset() {
        this.obstacles = [];
        this.spawnTimer = 0;
    }

    update(baseSpeed, speedMultiplier) {
        this.spawnTimer--;
        
        if (this.spawnTimer <= 0) {
            this.spawn();
            // Randomize next spawn time, decrease it slightly as game speeds up
            const intervalRange = Math.max(30, this.maxSpawnInterval - (speedMultiplier * 10));
            this.currentSpawnInterval = Math.floor(Math.random() * intervalRange) + this.minSpawnInterval;
            this.spawnTimer = this.currentSpawnInterval;
        }

        this.obstacles.forEach(obs => obs.update(baseSpeed, speedMultiplier));
        
        // Remove off-screen obstacles
        this.obstacles = this.obstacles.filter(obs => obs.x + obs.width > 0);
    }

    spawn() {
        // Randomly choose obstacle type
        const type = Math.random() < 0.7 ? 'block' : 'spike';
        
        let width, height, y;
        
        if (type === 'block') {
            width = Math.random() * 30 + 30; // 30 to 60 wide
            height = Math.random() * 40 + 40; // 40 to 80 tall
            y = this.groundY - height;
        } else {
            // spikes are generally shorter but wider
            width = 40;
            height = 30;
            y = this.groundY - height;
        }

        this.obstacles.push(new Obstacle(this.canvasWidth, y, width, height, 0, type));
    }

    draw(ctx) {
        this.obstacles.forEach(obs => obs.draw(ctx));
    }

    checkCollision(player) {
        // Simple AABB collision
        for (let obs of this.obstacles) {
            if (player.x < obs.x + obs.width &&
                player.x + player.width > obs.x &&
                player.y < obs.y + obs.height &&
                player.y + player.height > obs.y) {
                
                // Fine-tune spike collision (triangle vs rectangle)
                if (obs.type === 'spike') {
                   // A rough approximation for the triangle slop
                   // Just making hitbox a bit smaller for fairness
                   if (player.y + player.height > obs.y + 10 && 
                       player.x + player.width > obs.x + 10 && 
                       player.x < obs.x + obs.width - 10) {
                        return true;
                   }
                } else {
                    return true;
                }
            }
        }
        return false;
    }
}
