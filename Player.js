class Player {
    constructor(canvasWidth, canvasHeight) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        
        this.size = 40;
        this.x = canvasWidth * 0.2; // 20% from left
        this.y = 0;
        
        // Physics
        this.velocityY = 0;
        this.gravity = 0.8;
        this.jumpForce = -15;
        this.groundY = canvasHeight * 0.8; // 80% from top
        
        this.isJumping = false;
        this.jumpsLeft = 2; // For double jump
        
        this.color = '#00eeff';
        
        this.width = this.size;
        this.height = this.size;
        
        this.reset();
    }
    
    reset() {
        this.y = this.groundY - this.height;
        this.velocityY = 0;
        this.jumpsLeft = 2;
        this.isJumping = false;
    }

    jump(audioManager, particleSystem) {
        if (this.jumpsLeft > 0) {
            this.velocityY = this.jumpForce;
            this.isJumping = true;
            this.jumpsLeft--;
            
            if (this.jumpsLeft === 1) {
                audioManager.playJump();
                particleSystem.emit(this.x + this.width/2, this.y + this.height, '#fff', 10, 'burst');
            } else {
                audioManager.playDoubleJump();
                particleSystem.emit(this.x + this.width/2, this.y + this.height, '#00eeff', 15, 'burst');
            }
        }
    }

    update(particleSystem) {
        this.velocityY += this.gravity;
        this.y += this.velocityY;

        // Ground collision
        if (this.y >= this.groundY - this.height) {
            this.y = this.groundY - this.height;
            this.velocityY = 0;
            this.isJumping = false;
            this.jumpsLeft = 2;
        }

        // Particle trail when running
        if (!this.isJumping && Math.random() < 0.3) {
            particleSystem.emit(this.x, this.y + this.height, this.color, 1, 'trail');
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        // Add a slight glow effect
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Reset shadow
        ctx.shadowBlur = 0;
        
        // Draw character details (simple eye)
        ctx.fillStyle = '#fff';
        ctx.fillRect(this.x + this.width - 15, this.y + 10, 8, 8);
    }
}
