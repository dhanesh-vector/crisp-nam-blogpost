import * as d3 from 'd3';

export function initNamStructure(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Clear previous
    container.innerHTML = '';

    const width = 800;
    const height = 400; // Compact height
    const margin = { top: 20, right: 20, bottom: 20, left: 20 };

    const svg = d3.select(container)
        .append('svg')
        .attr('width', '100%')
        .attr('height', 'auto')
        .attr('viewBox', `0 0 ${width} ${height}`)
        .style('max-width', '100%')
        .style('height', 'auto');

    // Definitions for markers
    const defs = svg.append('defs');
    defs.append('marker')
        .attr('id', 'arrowhead-nam')
        .attr('viewBox', '0 -5 10 10')
        .attr('refX', 8)
        .attr('refY', 0)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-5L10,0L0,5')
        .attr('fill', '#666');

    // Layout
    const xStart = 50;
    const yStart = 60;
    const yGap = 100;

    // Nodes Data
    const features = [
        { id: 'x1', label: 'Feature x₁', y: yStart },
        { id: 'x2', label: 'Feature x₂', y: yStart + yGap },
        { id: 'x3', label: 'Feature x₃', y: yStart + yGap * 2 }
    ];

    // Layers X Coordinates
    const xFeatures = xStart;
    const xNets = xStart + 180;
    const xOutputs = xNets + 180;
    const xSum = xOutputs + 150;
    const xPred = xSum + 120;

    // Draw Groups
    const edgesGroup = svg.append('g').attr('class', 'edges');
    const nodesGroup = svg.append('g').attr('class', 'nodes');

    // --- Draw Nodes ---

    // 1. Features
    features.forEach(f => {
        drawBox(nodesGroup, xFeatures, f.y, f.label, '#e3f2fd', '#2196f3', f.id);
    });
    // Ellipsis for features
    nodesGroup.append('text').attr('x', xFeatures + 50).attr('y', yStart + yGap * 2.7).text('⋮').attr('class', 'arch-text').attr('text-anchor', 'middle');

    // 2. Neural Nets
    features.forEach(f => {
        drawBox(nodesGroup, xNets, f.y, `Neural Net ${f.id.replace('x', '')}`, '#e8f5e9', '#4caf50', `net-${f.id}`, 120);
    });
    nodesGroup.append('text').attr('x', xNets + 60).attr('y', yStart + yGap * 2.7).text('⋮').attr('class', 'arch-text').attr('text-anchor', 'middle');

    // 3. Shape Function Outputs
    features.forEach(f => {
        drawBox(nodesGroup, xOutputs, f.y, `f${f.id.replace('x', '')}(${f.label.split(' ')[1]})`, '#fff3e0', '#ff9800', `func-${f.id}`, 80);
    });
    nodesGroup.append('text').attr('x', xOutputs + 40).attr('y', yStart + yGap * 2.7).text('⋮').attr('class', 'arch-text').attr('text-anchor', 'middle');

    // 4. Sum Node
    const ySum = yStart + yGap; // Centered
    drawCircle(nodesGroup, xSum, ySum, '+', '#f5f5f5', '#9e9e9e', 'sum');

    // 5. Prediction Node
    drawBox(nodesGroup, xPred, ySum - 20, 'Prediction', '#fce4ec', '#e91e63', 'pred', 100);

    // --- Draw Edges ---

    features.forEach(f => {
        // Feature -> Net
        drawArrow(edgesGroup, xFeatures + 100, f.y + 20, xNets, f.y + 20);

        // Net -> Function
        drawArrow(edgesGroup, xNets + 120, f.y + 20, xOutputs, f.y + 20);

        // Function -> Sum
        // Calculate curve
        const startX = xOutputs + 80;
        const startY = f.y + 20;
        drawArrowCurve(edgesGroup, startX, startY, xSum, ySum);
    });

    // Sum -> Prediction
    drawArrow(edgesGroup, xSum + 20, ySum, xPred, ySum);


    // --- Helpers ---

    function drawBox(group, x, y, text, fill, stroke, id, w = 100, h = 40) {
        const g = group.append('g').attr('id', id);
        g.append('rect')
            .attr('x', x)
            .attr('y', y)
            .attr('width', w)
            .attr('height', h)
            .attr('rx', 5)
            .attr('ry', 5)
            .attr('fill', fill)
            .attr('stroke', stroke)
            .attr('stroke-width', 2);

        g.append('text')
            .attr('x', x + w / 2)
            .attr('y', y + h / 2 + 5)
            .attr('text-anchor', 'middle')
            .attr('font-size', '14px')
            .attr('fill', '#333')
            .text(text);
        return g;
    }

    function drawCircle(group, x, y, text, fill, stroke, id, r = 20) {
        const g = group.append('g').attr('id', id);
        g.append('circle')
            .attr('cx', x)
            .attr('cy', y)
            .attr('r', r)
            .attr('fill', fill)
            .attr('stroke', stroke)
            .attr('stroke-width', 2);

        g.append('text')
            .attr('x', x)
            .attr('y', y + 5)
            .attr('text-anchor', 'middle')
            .attr('font-size', '20px')
            .text(text);
        return g;
    }

    function drawArrow(group, x1, y1, x2, y2) {
        group.append('line')
            .attr('x1', x1)
            .attr('y1', y1)
            .attr('x2', x2)
            .attr('y2', y2)
            .attr('stroke', '#666')
            .attr('stroke-width', 2)
            .attr('marker-end', 'url(#arrowhead-nam)');
    }

    function drawArrowCurve(group, x1, y1, x2, y2) {
        const midX = (x1 + x2) / 2;
        const path = d3.path();
        path.moveTo(x1, y1);
        path.bezierCurveTo(midX, y1, midX, y2, x2, y2);

        group.append('path')
            .attr('d', path.toString())
            .attr('stroke', '#666')
            .attr('stroke-width', 2)
            .attr('fill', 'none')
            .attr('marker-end', 'url(#arrowhead-nam)');
    }

    // Optional simple animation on load
    d3.selectAll('.nodes rect').style('opacity', 0).transition().duration(800).style('opacity', 1);
}
