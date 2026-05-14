const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let nodes = [];
let edges = [];

let mode = "add";
let selectedNode = null;
let draggingNode = null;

/* =========================
   MODOS
========================= */

function setMode(newMode) {

    mode = newMode;

    const indicator =
        document.getElementById("modeIndicator");

    const names = {
        add: "Crear Nodo",
        edge: "Conectar Nodos",
        delete: "Eliminar Nodo"
    };

    indicator.innerText = names[newMode];
}

/* =========================
   CLICK
========================= */

canvas.addEventListener("click", (e) => {

    const rect =
        canvas.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const clickedNode = getNodeAt(x, y);

    /* CREAR */

    if (mode === "add" && !clickedNode) {

        const node = {
            id: nodes.length,
            x,
            y,
            dist: "∞",
            visited: false,
            active: false
        };

        nodes.push(node);
    }

    /* ELIMINAR */

    else if (
        mode === "delete" &&
        clickedNode
    ) {

        nodes = nodes.filter(
            n => n !== clickedNode
        );

        edges = edges.filter(
            e =>
                e.from !== clickedNode &&
                e.to !== clickedNode
        );
    }

    /* CONECTAR */

    else if (
        mode === "edge" &&
        clickedNode
    ) {

        if (!selectedNode) {

            selectedNode = clickedNode;

        } else {

            if (selectedNode === clickedNode) {

                selectedNode = null;
                return;
            }

            const weight = parseInt(
                prompt("Ingrese el peso:", 1)
            );

            if (
                !isNaN(weight) &&
                weight > 0
            ) {

                edges.push({
                    from: selectedNode,
                    to: clickedNode,
                    weight,
                    shortest: false
                });
            }

            selectedNode = null;
        }
    }

    draw();
});

/* =========================
   DRAG NODES
========================= */

canvas.addEventListener("mousedown", (e) => {

    const rect =
        canvas.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    draggingNode = getNodeAt(x, y);
});

canvas.addEventListener("mousemove", (e) => {

    if (!draggingNode) return;

    const rect =
        canvas.getBoundingClientRect();

    draggingNode.x =
        e.clientX - rect.left;

    draggingNode.y =
        e.clientY - rect.top;

    draw();
});

canvas.addEventListener("mouseup", () => {

    draggingNode = null;
});

/* =========================
   DIBUJAR
========================= */

function draw() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    /* EDGES */

    edges.forEach(edge => {

        const gradient =
            ctx.createLinearGradient(
                edge.from.x,
                edge.from.y,
                edge.to.x,
                edge.to.y
            );

        if (edge.shortest) {

            gradient.addColorStop(
                0,
                "#ef4444"
            );

            gradient.addColorStop(
                1,
                "#f43f5e"
            );

        } else {

            gradient.addColorStop(
                0,
                "#94a3b8"
            );

            gradient.addColorStop(
                1,
                "#e2e8f0"
            );
        }

        ctx.beginPath();

        ctx.strokeStyle = gradient;

        ctx.lineWidth =
            edge.shortest ? 5 : 2;

        ctx.shadowColor =
            edge.shortest
                ? "#ef4444"
                : "transparent";

        ctx.shadowBlur =
            edge.shortest ? 15 : 0;

        ctx.moveTo(
            edge.from.x,
            edge.from.y
        );

        ctx.lineTo(
            edge.to.x,
            edge.to.y
        );

        ctx.stroke();

        ctx.shadowBlur = 0;

        drawArrow(edge);

        /* PESO */

        const mx =
            (edge.from.x + edge.to.x) / 2;

        const my =
            (edge.from.y + edge.to.y) / 2;

        ctx.beginPath();

        ctx.fillStyle = "#020617";

        ctx.arc(
            mx,
            my,
            16,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.fillStyle = "#22d3ee";

        ctx.font =
            "bold 14px Segoe UI";

        ctx.textAlign = "center";

        ctx.fillText(
            edge.weight,
            mx,
            my + 5
        );
    });

    /* NODES */

    nodes.forEach(node => {

        ctx.beginPath();

        if (node.active) {

            ctx.fillStyle = "#facc15";

            ctx.shadowColor = "#facc15";

            ctx.shadowBlur = 30;

        } else if (node.visited) {

            ctx.fillStyle = "#22c55e";

            ctx.shadowColor = "#22c55e";

            ctx.shadowBlur = 20;

        } else {

            ctx.fillStyle = "#60a5fa";

            ctx.shadowColor = "#60a5fa";

            ctx.shadowBlur = 15;
        }

        ctx.arc(
            node.x,
            node.y,
            26,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.shadowBlur = 0;

        /* BORDE */

        ctx.lineWidth = 3;

        ctx.strokeStyle = "#e2e8f0";

        ctx.stroke();

        /* TEXTO */

        ctx.fillStyle = "white";

        ctx.font =
            "bold 17px Segoe UI";

        ctx.textAlign = "center";

        ctx.fillText(
            node.id,
            node.x,
            node.y + 6
        );

        /* DISTANCIA */

        ctx.fillStyle = "#fb7185";

        ctx.font =
            "bold 14px Segoe UI";

        ctx.fillText(
            node.dist,
            node.x,
            node.y + 45
        );
    });
}

/* =========================
   FLECHAS
========================= */

function drawArrow(edge) {

    const headLength = 14;

    const dx =
        edge.to.x - edge.from.x;

    const dy =
        edge.to.y - edge.from.y;

    const angle =
        Math.atan2(dy, dx);

    const x =
        edge.to.x -
        28 * Math.cos(angle);

    const y =
        edge.to.y -
        28 * Math.sin(angle);

    ctx.beginPath();

    ctx.moveTo(x, y);

    ctx.lineTo(
        x -
        headLength *
        Math.cos(angle - Math.PI / 6),

        y -
        headLength *
        Math.sin(angle - Math.PI / 6)
    );

    ctx.lineTo(
        x -
        headLength *
        Math.cos(angle + Math.PI / 6),

        y -
        headLength *
        Math.sin(angle + Math.PI / 6)
    );

    ctx.closePath();

    ctx.fillStyle =
        edge.shortest
            ? "#ef4444"
            : "#e2e8f0";

    ctx.fill();
}

/* =========================
   OBTENER NODO
========================= */

function getNodeAt(x, y) {

    return nodes.find(node =>

        Math.hypot(
            node.x - x,
            node.y - y
        ) < 26
    );
}

/* =========================
   TABLA
========================= */

function updateTable(
    dist,
    visited
) {

    const table =
        document.getElementById("table");

    table.innerHTML = "";

    nodes.forEach(node => {

        table.innerHTML += `
            <tr>
                <td>${node.id}</td>

                <td>
                    ${
                        dist[node.id] === Infinity
                            ? "∞"
                            : dist[node.id]
                    }
                </td>

                <td>
                    ${
                        visited[node.id]
                            ? "✔"
                            : ""
                    }
                </td>
            </tr>
        `;
    });
}

/* =========================
   PASOS
========================= */

function addStep(text) {

    const steps =
        document.getElementById("steps");

    steps.innerHTML += `
        <div class="step">
            ${text}
        </div>
    `;

    steps.scrollTop =
        steps.scrollHeight;
}

/* =========================
   RESET
========================= */

function resetGraph() {

    nodes.forEach(node => {

        node.dist = "∞";
        node.visited = false;
        node.active = false;
    });

    edges.forEach(edge => {

        edge.shortest = false;
    });

    document.getElementById(
        "steps"
    ).innerHTML = "";

    document.getElementById(
        "table"
    ).innerHTML = "";

    draw();
}

/* =========================
   DIJKSTRA
========================= */

async function runDijkstra() {

    if (nodes.length === 0) {

        alert("No hay nodos.");
        return;
    }

    resetGraph();

    const start = parseInt(
        prompt("Ingrese nodo inicial:")
    );

    const end = parseInt(
        prompt("Ingrese nodo destino:")
    );

    if (
        isNaN(start) ||
        !nodes[start] ||
        isNaN(end) ||
        !nodes[end]
    ) {

        alert("Nodo inválido");
        return;
    }

    const dist = {};
    const visited = {};
    const previous = {};

    nodes.forEach(node => {

        dist[node.id] = Infinity;

        previous[node.id] = null;
    });

    dist[start] = 0;

    nodes[start].dist = 0;

    for (let i = 0; i < nodes.length; i++) {

        let current = null;

        nodes.forEach(node => {

            if (
                !visited[node.id] &&
                (
                    current === null ||
                    dist[node.id] <
                    dist[current]
                )
            ) {

                current = node.id;
            }
        });

        if (
            current === null ||
            dist[current] === Infinity
        ) break;

        visited[current] = true;

        const currentNode =
            nodes[current];

        currentNode.active = true;

        addStep(
            `Visitando nodo ${current}`
        );

        draw();

        updateTable(
            dist,
            visited
        );

        await sleep(700);

        edges.forEach(edge => {

            if (
                edge.from.id === current &&
                !visited[edge.to.id]
            ) {

                const newDist =
                    dist[current] +
                    edge.weight;

                if (
                    newDist <
                    dist[edge.to.id]
                ) {

                    dist[edge.to.id] =
                        newDist;

                    previous[edge.to.id] =
                        current;

                    edge.to.dist =
                        newDist;

                    addStep(
                        `Nodo ${edge.to.id} actualizado a ${newDist}`
                    );
                }
            }
        });

        currentNode.active = false;

        currentNode.visited = true;

        draw();

        updateTable(
            dist,
            visited
        );

        await sleep(500);
    }

    /* CAMINO MÁS CORTO */

    let path = [];

    let temp = end;

    while (temp !== null) {

        path.unshift(temp);

        temp = previous[temp];
    }

    edges.forEach(edge => {

        edge.shortest = false;
    });

    for (
        let i = 0;
        i < path.length - 1;
        i++
    ) {

        const from = path[i];

        const to = path[i + 1];

        const edge = edges.find(e =>

            e.from.id === from &&
            e.to.id === to
        );

        if (edge) {

            edge.shortest = true;
        }
    }

    draw();

    /* RESULTADO */

    if (dist[end] === Infinity) {

        addStep(
            `No existe camino hacia el nodo ${end}`
        );

    } else {

        addStep(`
            ✅ Camino más corto:
            ${path.join(" → ")}
        `);

        addStep(`
            📏 Distancia total:
            ${dist[end]}
        `);

        alert(
            `Camino más corto:\n${path.join(" → ")}\n\nCosto total: ${dist[end]}`
        );
    }
}

/* =========================
   SLEEP
========================= */

function sleep(ms) {

    return new Promise(resolve =>

        setTimeout(resolve, ms)
    );
}

/* =========================
   INICIO
========================= */

draw();