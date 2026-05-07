const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');

let particles = [];

// Resize canvas
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener('resize', resize);
resize();

class Particle {
    constructor(x, y, width, height) {
        // Position within the card area
        this.x = x + Math.random() * width;
        this.y = y + Math.random() * height;
        
        // Initial velocity - slight upward and random horizontal
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = -Math.random() * 1.5 - 0.5;
        
        // Gravity (anti-gravity actually, pulls it up)
        this.gravity = -0.02;
        
        // Aesthetics
        this.size = Math.random() * 3 + 1;
        this.color = '#00f2ff';
        this.life = 1; // 1 to 0
        this.decay = Math.random() * 0.01 + 0.005;
        
        // Holographic fragment shape
        this.points = [];
        const numPoints = 3 + Math.floor(Math.random() * 3);
        for (let i = 0; i < numPoints; i++) {
            this.points.push({
                x: (Math.random() - 0.5) * this.size * 2,
                y: (Math.random() - 0.5) * this.size * 2
            });
        }
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity; // Float up faster
        this.life -= this.decay;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        
        ctx.beginPath();
        ctx.moveTo(this.points[0].x, this.points[0].y);
        for (let i = 1; i < this.points.length; i++) {
            ctx.lineTo(this.points[i].x, this.points[i].y);
        }
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
    }
}

function spawnParticles(rect) {
    const count = 100; // Detailed particle explosion
    for (let i = 0; i < count; i++) {
        particles.push(new Particle(rect.left, rect.top, rect.width, rect.height));
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        
        if (particles[i].life <= 0) {
            particles.splice(i, 1);
        }
    }
    
    requestAnimationFrame(animate);
}

animate();

// Handle Clicks for all interactive elements
document.querySelectorAll('.card, .nav-item, .logo, .ai-status, .user-profile').forEach(el => {
    el.style.cursor = 'pointer'; // Ensure they look clickable
    
    el.addEventListener('click', function(e) {
        if (this.classList.contains('vanished') || this.classList.contains('reappearing')) return;
        
        // Prevent click from bubbling if nested
        e.stopPropagation();

        const rect = this.getBoundingClientRect();
        
        // 1. Vanish effect
        this.classList.add('vanished');
        
        // 2. Trigger particles
        spawnParticles(rect);
        
        // 3. Reappear after 3 seconds (Updated from 5s)
        setTimeout(() => {
            this.classList.remove('vanished');
            this.classList.add('reappearing');
            
            // Remove reappearing class after animation finishes
            setTimeout(() => {
                this.classList.remove('reappearing');
            }, 1000);
        }, 3000);
    });
});


// Subtle background mouse glow
document.addEventListener('mousemove', (e) => {
    const sphere1 = document.querySelector('.sphere-1');
    const sphere2 = document.querySelector('.sphere-2');
    
    const x = e.clientX / window.innerWidth;
    const y = e.clientY / window.innerHeight;
    
    sphere1.style.transform = `translate(${x * 50}px, ${y * 50}px)`;
    sphere2.style.transform = `translate(${-x * 50}px, ${-y * 50}px)`;
});
