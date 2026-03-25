window.initColisiones = function () {
    const canvas = document.getElementById("canvasColisiones");
    let ctx = canvas.getContext("2d");

    const window_height = window.innerHeight / 2;
    const window_width = window.innerWidth / 2;

    canvas.height = window_height;
    canvas.width = window_width;

    let mouseX = 0;
    let mouseY = 0;

    let eliminados = 0;
    let totalGenerados = 0;
    let nivel = 1;

    const MAX_CIRCULOS = 80;
    const GRUPO = 10;

    const BASE_SPEED = 0.7;

    const countEl = document.getElementById("count");
    const percentageEl = document.getElementById("percentage");

    class Circle {
    constructor(x, y, r, angle) {
        this.x = x;
        this.y = y;
        this.r = r;

        this.baseRadius = r;

        // Color aleatorio tipo burbuja
        this.hue = Math.floor(Math.random() * 360);

        this.opacity = 0.6;
        this.eliminando = false;
        this.dead = false;

        this.explosion = 0; // progreso de explosión

        this.dx = Math.cos(angle) * (BASE_SPEED + nivel * 0.3);
        this.dy = Math.sin(angle) * (BASE_SPEED + nivel * 0.3);
    }

    draw() {
        ctx.beginPath();

        // Gradiente tipo burbuja
        let gradient = ctx.createRadialGradient(
            this.x - this.r * 0.3,
            this.y - this.r * 0.3,
            this.r * 0.2,
            this.x,
            this.y,
            this.r
        );

        gradient.addColorStop(0, `hsla(${this.hue}, 100%, 80%, ${this.opacity})`);
        gradient.addColorStop(1, `hsla(${this.hue}, 100%, 50%, 0.1)`);

        ctx.fillStyle = gradient;

        // Borde brillante
        ctx.strokeStyle = `hsla(${this.hue}, 100%, 70%, ${this.opacity})`;
        ctx.lineWidth = 2;

        ctx.shadowColor = `hsl(${this.hue}, 100%, 70%)`;
        ctx.shadowBlur = 20;

        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;
    }

    update() {
        // Movimiento normal si no está explotando
        if (!this.eliminando) {
            this.x += this.dx;
            this.y += this.dy;

            this.dx += (Math.random() - 0.5) * 0.02;
            this.dy += (Math.random() - 0.5) * 0.02;
        }

        // Hover
        let dx = this.x - mouseX;
        let dy = this.y - mouseY;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < this.r && !this.eliminando) {
            this.opacity = 0.9;
        } else if (!this.eliminando) {
            this.opacity = 0.6;
        }

        // Animación de explosión tipo burbuja
        if (this.eliminando) {
            this.explosion += 0.05;

            // Se expande
            this.r = this.baseRadius * (1 + this.explosion * 0.8);

            // Se desvanece
            this.opacity -= 0.05;

            // Ligera deformación visual (simulación simple)
            this.x += (Math.random() - 0.5) * 1.5;
            this.y += (Math.random() - 0.5) * 1.5;

            if (this.opacity <= 0) {
                this.dead = true;
            }
        }

        this.draw();
    }
}

    let circles = [];

    function generarGrupo() {
        if (totalGenerados >= MAX_CIRCULOS) return;

        nivel++;

        for (let i = 0; i < GRUPO; i++) {
            if (totalGenerados >= MAX_CIRCULOS) break;

            let lado = Math.floor(Math.random() * 4);
            let x, y, angle;

            // Generar desde distintos lados
            switch (lado) {
                case 0: // abajo
                    x = Math.random() * window_width;
                    y = window_height + 30;
                    angle = -Math.PI / 2 + (Math.random() - 0.5);
                    break;

                case 1: // arriba
                    x = Math.random() * window_width;
                    y = -30;
                    angle = Math.PI / 2 + (Math.random() - 0.5);
                    break;

                case 2: // izquierda
                    x = -30;
                    y = Math.random() * window_height;
                    angle = 0 + (Math.random() - 0.5);
                    break;

                case 3: // derecha
                    x = window_width + 30;
                    y = Math.random() * window_height;
                    angle = Math.PI + (Math.random() - 0.5);
                    break;
            }

            circles.push(new Circle(x, y, 20, angle));
            totalGenerados++;
        }
    }

    // Generar primer grupo
    generarGrupo();

    canvas.addEventListener("mousemove", (e) => {
        const rect = canvas.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
        mouseY = e.clientY - rect.top;
    });

    canvas.addEventListener("click", () => {
        circles.forEach(c => {
            let dx = c.x - mouseX;
            let dy = c.y - mouseY;
            let dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < c.r && !c.eliminando) {
                c.eliminando = true;
                eliminados++;
            }
        });
    });

    function actualizarStats() {
        let porcentaje = totalGenerados > 0
            ? ((eliminados / totalGenerados) * 100).toFixed(1)
            : 0;

        countEl.textContent = eliminados;
        percentageEl.textContent = porcentaje + "%";
    }

    function loop() {
        requestAnimationFrame(loop);
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Generar nuevos grupos cuando haya pocos activos
        if (circles.length < 5 && totalGenerados < MAX_CIRCULOS) {
            generarGrupo();
        }

        circles.forEach(c => c.update());

        // Eliminar fuera de pantalla o muertos
        circles = circles.filter(c => {
            return !c.dead &&
                c.x > -50 && c.x < window_width + 50 &&
                c.y > -50 && c.y < window_height + 50;
        });

        actualizarStats();
    }

    loop();
};