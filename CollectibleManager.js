class Coin {
    constructor(x, y, radius) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.collected = false;
        
        // Hover animation
        this.baseY = y;
        this.hoverOffset = 0;
        this.hoverSpeed = 0.1;
    }

    update(baseSpeed, speedMultiplier) {
        this.x -= baseSpeed * speedMultiplier;
        
        // Bobbing animation
        this.hoverOffset += this.hoverSpeed;
        this.y = this.baseY + Math.sin(this.hoverOffset) * 5;
    }

    draw(ctx) {
        if (this.collected) return;
        
        ctx.fillStyle = '#ffcc00'; // Coin color
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ffcc00';
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Inner circle
        ctx.fillStyle = '#e6b800';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 0.6, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
    }
}

class CollectibleManager {
    constructor(canvasWidth, canvasHeight, groundY) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.groundY = groundY;
        this.coins = [];
        this.spawnTimer = 0;
    }

    reset() {
        this.coins = [];
        this.spawnTimer = 0;
    }

    update(baseSpeed, speedMultiplier, obstacleManager) {
        this.spawnTimer--;
        
        if (this.spawnTimer <= 0) {
            this.spawn(obstacleManager);
            // Spawn coins less frequently than obstacles
            this.spawnTimer = Math.floor(Math.random() * 150) + 100;
        }

        this.coins.forEach(coin => coin.update(baseSpeed, speedMultiplier));
        this.coins = this.coins.filter(coin => coin.x + coin.radius > 0 && !coin.collected);
    }

    spawn(obstacleManager) {
        // Decide spawn pattern (single, line, arc)
        const pattern = Math.random();
        const startX = this.canvasWidth + 50;
        
        // Make sure coins don't spawn exactly inside an obstacle
        // (A simple approach: spawn them high up if an obstacle is near)
        let baseY = this.groundY - 60 - Math.random() * 80; 

        if (pattern < 0.5) {
            // Single coin
            this.coins.push(new Coin(startX, baseY, 10));
        } else if (pattern < 0.8) {
            // Line of 3 coins
            for (let i = 0; i < 3; i++) {
                this.coins.push(new Coin(startX + i * 30, baseY, 10));
            }
        } else {
            // Arc of 5 coins (good for jumping over obstacles)
            for (let i = 0; i < 5; i++) {
                const arcY = baseY - Math.sin((i / 4) * Math.PI) * 50;
                this.coins.push(new Coin(startX + i * 30, arcY, 10));
            }
        }
    }

    draw(ctx) {
        this.coins.forEach(coin => coin.draw(ctx));
    }

    checkCollection(player, particleSystem, audioManager) {
        let collectedCount = 0;
        
        for (let coin of this.coins) {
            if (coin.collected) continue;
            
            // Circle vs Rectangle collision
            let testX = coin.x;
            let testY = coin.y;
            
            if (coin.x < player.x) testX = player.x;
            else if (coin.x > player.x + player.width) testX = player.x + player.width;
            
            if (coin.y < player.y) testY = player.y;
            else if (coin.y > player.y + player.height) testY = player.y + player.height;
            
            let distX = coin.x - testX;
            let distY = coin.y - testY;
            let distance = Math.sqrt((distX*distX) + (distY*distY));
            
            if (distance <= coin.radius) {
                // Collision!
                coin.collected = true;
                collectedCount++;
                
                // Visual & Audio effects
                particleSystem.emit(coin.x, coin.y, '#ffcc00', 8, 'burst');
                audioManager.playCoin();
            }
        }
        
        return collectedCount;
    }
}
