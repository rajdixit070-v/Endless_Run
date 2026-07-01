class Particle {
    constructor(x, y, color, size, velocityX, velocityY, life) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = size;
        this.velocityX = velocityX;
        this.velocityY = velocityY;
        this.life = life;
        this.maxLife = life;
    }

    update() {
        this.x += this.velocityX;
        this.y += this.velocityY;
        this.life--;
    }

    draw(ctx) {
        ctx.globalAlpha = Math.max(0, this.life / this.maxLife);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    emit(x, y, color, count, type = 'burst') {
        for (let i = 0; i < count; i++) {
            let vx, vy, size, life;
            
            if (type === 'burst') {
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 5 + 2;
                vx = Math.cos(angle) * speed;
                vy = Math.sin(angle) * speed;
                size = Math.random() * 3 + 2;
                life = Math.random() * 20 + 20;
            } else if (type === 'trail') {
                vx = -Math.random() * 2 - 1;
                vy = (Math.random() - 0.5) * 2;
                size = Math.random() * 4 + 2;
                life = Math.random() * 15 + 10;
            }

            this.particles.push(new Particle(x, y, color, size, vx, vy, life));
        }
    }

    update() {
        this.particles.forEach(p => p.update());
        this.particles = this.particles.filter(p => p.life > 0);
    }

    draw(ctx) {
        this.particles.forEach(p => p.draw(ctx));
    }
    
    reset() {
        this.particles = [];
    }
}
