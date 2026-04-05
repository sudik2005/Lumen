'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface GraphNode {
    id: string;
    title: string;
    slug: string;
    keywords: string[];
    x: number;
    y: number;
    vx: number;
    vy: number;
}

interface GraphEdge {
    source: string;
    target: string;
    weight: number;
    sharedKeywords: string[];
}

export function GraphCanvas() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const nodesRef = useRef<GraphNode[]>([]);
    const edgesRef = useRef<GraphEdge[]>([]);
    const dragRef = useRef<GraphNode | null>(null);
    const hoverRef = useRef<GraphNode | null>(null);
    const mouseRef = useRef({ x: 0, y: 0 });
    const animRef = useRef<number>(0);
    const [loading, setLoading] = useState(true);
    const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
    const router = useRouter();

    // Fetch graph data
    useEffect(() => {
        fetch('/api/graph')
            .then(res => res.json())
            .then(data => {
                nodesRef.current = data.nodes.map((n: any) => ({ ...n, vx: 0, vy: 0 }));
                edgesRef.current = data.edges;
                setLoading(false);
            });
    }, []);

    // Physics simulation + rendering
    const animate = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const nodes = nodesRef.current;
        const edges = edgesRef.current;
        const W = canvas.width;
        const H = canvas.height;

        // Clear
        ctx.fillStyle = '#050505';
        ctx.fillRect(0, 0, W, H);

        // Draw subtle grid
        ctx.strokeStyle = 'rgba(255,255,255,0.015)';
        ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 60) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
        }
        for (let y = 0; y < H; y += 60) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }

        // Physics: repulsion between all nodes
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const dx = nodes[j].x - nodes[i].x;
                const dy = nodes[j].y - nodes[i].y;
                const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                const force = 8000 / (dist * dist);
                const fx = (dx / dist) * force;
                const fy = (dy / dist) * force;
                nodes[i].vx -= fx;
                nodes[i].vy -= fy;
                nodes[j].vx += fx;
                nodes[j].vy += fy;
            }
        }

        // Physics: attraction along edges
        for (const edge of edges) {
            const source = nodes.find(n => n.id === edge.source);
            const target = nodes.find(n => n.id === edge.target);
            if (!source || !target) continue;
            const dx = target.x - source.x;
            const dy = target.y - source.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            const force = (dist - 200) * 0.01 * edge.weight;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            source.vx += fx;
            source.vy += fy;
            target.vx -= fx;
            target.vy -= fy;
        }

        // Physics: center gravity
        for (const node of nodes) {
            node.vx += (W / 2 - node.x) * 0.001;
            node.vy += (H / 2 - node.y) * 0.001;
        }

        // Apply velocity
        for (const node of nodes) {
            if (dragRef.current === node) continue;
            node.vx *= 0.85;
            node.vy *= 0.85;
            node.x += node.vx;
            node.y += node.vy;
            // Bounds
            node.x = Math.max(60, Math.min(W - 60, node.x));
            node.y = Math.max(60, Math.min(H - 60, node.y));
        }

        // Draw edges
        for (const edge of edges) {
            const source = nodes.find(n => n.id === edge.source);
            const target = nodes.find(n => n.id === edge.target);
            if (!source || !target) continue;

            const isHovered = hoverRef.current &&
                (hoverRef.current.id === edge.source || hoverRef.current.id === edge.target);

            ctx.beginPath();
            ctx.moveTo(source.x, source.y);
            ctx.lineTo(target.x, target.y);
            ctx.strokeStyle = isHovered
                ? `rgba(99, 102, 241, ${0.3 + edge.weight * 0.1})`
                : `rgba(99, 102, 241, ${0.08 + edge.weight * 0.03})`;
            ctx.lineWidth = isHovered ? 2 : 1;
            ctx.stroke();

            // Edge label (shared keywords)
            if (isHovered) {
                const mx = (source.x + target.x) / 2;
                const my = (source.y + target.y) / 2;
                ctx.font = '10px Inter, sans-serif';
                ctx.fillStyle = 'rgba(99, 102, 241, 0.6)';
                ctx.textAlign = 'center';
                ctx.fillText(edge.sharedKeywords.slice(0, 3).join(', '), mx, my - 8);
            }
        }

        // Draw nodes
        for (const node of nodes) {
            const isHovered = hoverRef.current?.id === node.id;
            const radius = isHovered ? 28 : 22;

            // Glow
            if (isHovered) {
                const glow = ctx.createRadialGradient(node.x, node.y, radius, node.x, node.y, radius * 3);
                glow.addColorStop(0, 'rgba(99, 102, 241, 0.15)');
                glow.addColorStop(1, 'rgba(99, 102, 241, 0)');
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(node.x, node.y, radius * 3, 0, Math.PI * 2);
                ctx.fill();
            }

            // Node circle
            const gradient = ctx.createRadialGradient(node.x - 5, node.y - 5, 2, node.x, node.y, radius);
            gradient.addColorStop(0, isHovered ? '#6366f1' : '#2d2d3f');
            gradient.addColorStop(1, isHovered ? '#4338ca' : '#1a1a2e');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
            ctx.fill();

            // Border
            ctx.strokeStyle = isHovered ? 'rgba(99, 102, 241, 0.8)' : 'rgba(99, 102, 241, 0.15)';
            ctx.lineWidth = isHovered ? 2 : 1;
            ctx.stroke();

            // Label
            ctx.font = `${isHovered ? 'bold 13px' : '11px'} Inter, sans-serif`;
            ctx.fillStyle = isHovered ? '#e0e0ff' : '#8888aa';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            // Truncate title
            const maxChars = 12;
            const label = node.title.length > maxChars ? node.title.slice(0, maxChars) + '…' : node.title;
            ctx.fillText(label, node.x, node.y + radius + 16);
        }

        // Tooltip for hovered node
        if (hoverRef.current) {
            const n = hoverRef.current;
            const tooltipY = n.y - 50;
            ctx.font = 'bold 13px Inter, sans-serif';
            ctx.fillStyle = 'rgba(255,255,255,0.9)';
            ctx.textAlign = 'center';
            ctx.fillText(n.title, n.x, tooltipY);

            ctx.font = '10px Inter, sans-serif';
            ctx.fillStyle = 'rgba(99, 102, 241, 0.7)';
            ctx.fillText(n.keywords.slice(0, 4).join(' · '), n.x, tooltipY + 16);
        }

        animRef.current = requestAnimationFrame(animate);
    }, []);

    useEffect(() => {
        if (!loading) {
            animRef.current = requestAnimationFrame(animate);
        }
        return () => cancelAnimationFrame(animRef.current);
    }, [loading, animate]);

    // Resize canvas
    useEffect(() => {
        const resize = () => {
            const canvas = canvasRef.current;
            if (!canvas) return;
            canvas.width = canvas.parentElement?.clientWidth || 800;
            canvas.height = canvas.parentElement?.clientHeight || 600;
        };
        resize();
        window.addEventListener('resize', resize);
        return () => window.removeEventListener('resize', resize);
    }, []);

    // Mouse handlers
    const getNodeAt = (x: number, y: number): GraphNode | null => {
        for (const node of nodesRef.current) {
            const dx = node.x - x;
            const dy = node.y - y;
            if (dx * dx + dy * dy < 28 * 28) return node;
        }
        return null;
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        mouseRef.current = { x, y };

        if (dragRef.current) {
            dragRef.current.x = x;
            dragRef.current.y = y;
            dragRef.current.vx = 0;
            dragRef.current.vy = 0;
        }

        const node = getNodeAt(x, y);
        hoverRef.current = node;
        setHoveredNode(node);

        if (canvasRef.current) {
            canvasRef.current.style.cursor = node ? 'pointer' : 'default';
        }
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        const node = getNodeAt(e.clientX - rect.left, e.clientY - rect.top);
        if (node) dragRef.current = node;
    };

    const handleMouseUp = () => {
        dragRef.current = null;
    };

    const handleDoubleClick = (e: React.MouseEvent) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        const node = getNodeAt(e.clientX - rect.left, e.clientY - rect.top);
        if (node) router.push(`/notes/${node.slug}`);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                    <p className="text-sm text-zinc-600 font-medium">Building knowledge graph...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full h-full">
            <canvas
                ref={canvasRef}
                className="w-full h-full"
                onMouseMove={handleMouseMove}
                onMouseDown={handleMouseDown}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onDoubleClick={handleDoubleClick}
            />
            {/* Legend */}
            <div className="absolute bottom-4 left-4 bg-[#0d0d0d]/80 backdrop-blur-sm border border-white/[0.04] rounded-xl px-4 py-3 text-[10px] text-zinc-600 space-y-1">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-[#2d2d3f] border border-indigo-500/20" />
                    <span>Note (drag to move)</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-6 h-[1px] bg-indigo-500/30" />
                    <span>Shared keywords</span>
                </div>
                <div className="text-zinc-700 mt-1">Double-click a node to open</div>
            </div>
        </div>
    );
}
