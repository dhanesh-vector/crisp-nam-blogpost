import * as d3 from 'd3';

export function initArchitectureDiagram(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Clear previous
    container.innerHTML = '';

    const width = 1100;
    const height = 600;
    const margin = { top: 40, right: 20, bottom: 40, left: 20 };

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
        .attr('id', 'arrowhead')
        .attr('viewBox', '0 -5 10 10')
        .attr('refX', 8)
        .attr('refY', 0)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-5L10,0L0,5')
        .attr('fill', '#999');

    defs.append('marker')
        .attr('id', 'arrowhead-blue')
        .attr('viewBox', '0 -5 10 10')
        .attr('refX', 8)
        .attr('refY', 0)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-5L10,0L0,5')
        .attr('fill', '#4a90e2');

    defs.append('marker')
        .attr('id', 'arrowhead-red')
        .attr('viewBox', '0 -5 10 10')
        .attr('refX', 8)
        .attr('refY', 0)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-5L10,0L0,5')
        .attr('fill', '#e24a4a');

    // Layout parameters
    const xStart = 50;
    const yStart = 80;
    const xGap = 160;
    const yGap = 100;

    // Data structure for the diagram
    const features = [
        { id: 'x1', label: 'Feature x₁', y: yStart },
        { id: 'x2', label: 'Feature x₂', y: yStart + yGap },
        { id: 'xp', label: 'Feature xₚ', y: yStart + yGap * 2.5 } // Gap for ellipsis
    ];

    // Draw layers

    // 1. Inputs
    const featureGroup = svg.append('g').attr('class', 'features');
    features.forEach(f => {
        drawBox(featureGroup, xStart, f.y, f.label, '#e3f2fd', '#2196f3', f.id);
    });
    // Ellipsis
    featureGroup.append('text').attr('x', xStart + 50).attr('y', yStart + yGap * 1.8).text('⋮').attr('class', 'arch-text');

    // 2. FeatureNets
    const netX = xStart + xGap + 20;
    const netGroup = svg.append('g').attr('class', 'feature-nets');
    features.forEach(f => {
        drawBox(netGroup, netX, f.y, `FeatureNet f(${f.label.split(' ')[1]})`, '#e8f5e9', '#4caf50', 'net-' + f.id, 140);
    });
    netGroup.append('text').attr('x', netX + 70).attr('y', yStart + yGap * 1.8).text('⋮').attr('class', 'arch-text');

    // 3. Representations
    const repX = netX + xGap + 40; // Shift more
    const repGroup = svg.append('g').attr('class', 'representations');
    features.forEach((f, i) => {
        drawBox(repGroup, repX, f.y, `h${i === 2 ? 'p' : i + 1}`, '#fff3e0', '#ff9800', 'h-' + f.id, 60);
    });
    repGroup.append('text').attr('x', repX + 30).attr('y', yStart + yGap * 1.8).text('⋮').attr('class', 'arch-text');

    // 4. Projections (Split)
    const projX = repX + xGap;
    const projGroup = svg.append('g').attr('class', 'projections');

    features.forEach((f, i) => {
        // Risk 1 (Blue, Up)
        drawBox(projGroup, projX, f.y - 25, `g${i === 2 ? 'p' : i + 1},1`, 'white', '#2196f3', `g1-${f.id}`, 80, 40);
        // Risk 2 (Red, Down)
        drawBox(projGroup, projX, f.y + 25, `g${i === 2 ? 'p' : i + 1},2`, 'white', '#f44336', `g2-${f.id}`, 80, 40);
    });

    // 5. Sums
    const sumX = projX + xGap;
    const sumGroup = svg.append('g').attr('class', 'sums');
    const sum1Y = yStart + yGap * 0.5;
    const sum2Y = yStart + yGap * 2.0;

    drawCircle(sumGroup, sumX, sum1Y, '+', '#f5f5f5', '#2196f3', 'sum1');
    drawCircle(sumGroup, sumX, sum2Y, '+', '#f5f5f5', '#f44336', 'sum2');

    // 6. Aggregators
    const aggX = sumX + 100;
    const aggGroup = svg.append('g').attr('class', 'aggregators');
    drawBox(aggGroup, aggX, sum1Y - 20, 'Aggregator', '#eeeeee', '#9e9e9e', 'agg1', 100);
    drawBox(aggGroup, aggX, sum2Y - 20, 'Aggregator', '#eeeeee', '#9e9e9e', 'agg2', 100);

    // 7. Final Risks
    const riskX = aggX + 130;
    const riskGroup = svg.append('g').attr('class', 'risks');
    drawBox(riskGroup, riskX, sum1Y - 20, 'η₁(x)', '#e3f2fd', '#2196f3', 'eta1', 80);
    drawBox(riskGroup, riskX, sum2Y - 20, 'η₂(x)', '#ffebee', '#f44336', 'eta2', 80);


    // --- Connections ---
    const edgesLayer = svg.append('g').attr('class', 'edges').lower();

    // x -> Net -> h
    features.forEach(f => {
        drawArrow(edgesLayer, xStart + 100, f.y + 20, netX, f.y + 20, '#999'); // x -> net
        drawArrow(edgesLayer, netX + 140, f.y + 20, repX, f.y + 20, '#999');   // net -> h

        // h -> g1 (blue)
        drawArrow(edgesLayer, repX + 60, f.y + 20, projX, f.y - 25 + 20, '#4a90e2', 'arrowhead-blue');
        // h -> g2 (red)
        drawArrow(edgesLayer, repX + 60, f.y + 20, projX, f.y + 25 + 20, '#e24a4a', 'arrowhead-red');

        // g1 -> sum1
        const g1Box = { x: projX + 80, y: f.y - 5 };
        drawArrowCurve(edgesLayer, g1Box.x, g1Box.y, sumX, sum1Y, '#4a90e2');

        // g2 -> sum2
        const g2Box = { x: projX + 80, y: f.y + 45 };
        drawArrowCurve(edgesLayer, g2Box.x, g2Box.y, sumX, sum2Y, '#e24a4a');
    });

    // sum -> agg -> eta
    drawArrow(edgesLayer, sumX + 20, sum1Y, aggX, sum1Y, '#4a90e2', 'arrowhead-blue');
    drawArrow(edgesLayer, aggX + 100, sum1Y, riskX, sum1Y, '#4a90e2', 'arrowhead-blue');

    drawArrow(edgesLayer, sumX + 20, sum2Y, aggX, sum2Y, '#e24a4a', 'arrowhead-red');
    drawArrow(edgesLayer, aggX + 100, sum2Y, riskX, sum2Y, '#e24a4a', 'arrowhead-red');


    // Helpers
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
    }

    function drawArrow(group, x1, y1, x2, y2, color, markerId = 'arrowhead') {
        group.append('line')
            .attr('x1', x1)
            .attr('y1', y1)
            .attr('x2', x2)
            .attr('y2', y2)
            .attr('stroke', color)
            .attr('stroke-width', 2)
            .attr('marker-end', `url(#${markerId})`);
    }

    function drawArrowCurve(group, x1, y1, x2, y2, color) {
        const midX = (x1 + x2) / 2;
        const path = d3.path();
        path.moveTo(x1, y1);
        path.bezierCurveTo(midX, y1, midX, y2, x2, y2);

        group.append('path')
            .attr('d', path.toString())
            .attr('stroke', color)
            .attr('stroke-width', 2)
            .attr('fill', 'none')
            .attr('marker-end', color.includes('e24a4a') ? 'url(#arrowhead-red)' : 'url(#arrowhead-blue)');
    }

    // Animation: Flow particles
    function animateParticles() {
        features.forEach((f, i) => {
            const particle = svg.append('circle')
                .attr('r', 4)
                .attr('fill', '#333')
                .attr('cx', xStart + 100)
                .attr('cy', f.y + 20);

            particle.transition()
                .duration(1000)
                .attr('cx', netX)
                .transition()
                .duration(1000)
                .attr('cx', repX)
                .transition()
                .on('end', () => {
                    // Split
                    const p1 = svg.append('circle').attr('r', 3).attr('fill', '#2196f3').attr('cx', repX + 60).attr('cy', f.y + 20);
                    const p2 = svg.append('circle').attr('r', 3).attr('fill', '#f44336').attr('cx', repX + 60).attr('cy', f.y + 20);

                    p1.transition().duration(1000)
                        .attrTween('transform', function () {
                            const startX = repX + 60; const startY = f.y + 20;
                            const endX = sumX; const endY = sum1Y;
                            return (t) => {
                                const x = startX + (endX - startX) * t;
                                // Simple easing for y
                                const y = startY + (endY - startY) * t;
                                return `translate(${x - startX}, ${y - startY})`;
                            };
                        })
                        .remove();

                    p2.transition().duration(1000)
                        .attrTween('transform', function () {
                            const startX = repX + 60; const startY = f.y + 20;
                            const endX = sumX; const endY = sum2Y;
                            return (t) => {
                                const x = startX + (endX - startX) * t;
                                const y = startY + (endY - startY) * t;
                                return `translate(${x - startX}, ${y - startY})`;
                            };
                        })
                        .remove();

                    particle.remove();
                });
        });

        setTimeout(animateParticles, 4000);
    }

    // animateParticles(); // Optional: enable if desired
}
