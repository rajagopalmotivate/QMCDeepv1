import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Atom } from '../types';

interface MoleculeVisualizerProps {
  atom1: Atom;
  atom2: Atom;
  distance: number; // in Angstroms
}

const MoleculeVisualizer: React.FC<MoleculeVisualizerProps> = ({ atom1, atom2, distance }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = svgRef.current.clientWidth;
    const height = 200;
    const centerX = width / 2;
    const centerY = height / 2;

    // Scale: 1 Angstrom = 60 pixels for visibility
    const scalePixels = 50; 
    const separation = distance * scalePixels;
    
    // Atom visual radius (scaled down from pm to be reasonable on screen)
    // 100pm ~= 25px
    const r1 = (atom1.radius / 100) * 20;
    const r2 = (atom2.radius / 100) * 20;

    const group = svg.append("g")
      .attr("transform", `translate(${centerX}, ${centerY})`);

    // Bond (Line)
    group.append("line")
      .attr("x1", -separation / 2)
      .attr("y1", 0)
      .attr("x2", separation / 2)
      .attr("y2", 0)
      .attr("stroke", "#94a3b8")
      .attr("stroke-width", 6)
      .attr("stroke-linecap", "round");

    // Atom 1
    const a1Group = group.append("g")
      .attr("transform", `translate(${-separation / 2}, 0)`);
      
    a1Group.append("circle")
      .attr("r", r1)
      .attr("fill", atom1.color)
      .attr("stroke", "#334155")
      .attr("stroke-width", 2)
      .attr("cx", 0)
      .attr("cy", 0);
      
    a1Group.append("text")
      .text(atom1.symbol)
      .attr("text-anchor", "middle")
      .attr("dy", ".35em")
      .attr("fill", "#1e293b")
      .attr("font-weight", "bold")
      .attr("font-size", `${Math.max(10, r1 * 0.8)}px`);

    // Atom 2
    const a2Group = group.append("g")
      .attr("transform", `translate(${separation / 2}, 0)`);

    a2Group.append("circle")
      .attr("r", r2)
      .attr("fill", atom2.color)
      .attr("stroke", "#334155")
      .attr("stroke-width", 2)
      .attr("cx", 0)
      .attr("cy", 0);

    a2Group.append("text")
      .text(atom2.symbol)
      .attr("text-anchor", "middle")
      .attr("dy", ".35em")
      .attr("fill", "#1e293b")
      .attr("font-weight", "bold")
      .attr("font-size", `${Math.max(10, r2 * 0.8)}px`);

    // Distance Label
    group.append("text")
      .text(`${distance.toFixed(2)} Å`)
      .attr("text-anchor", "middle")
      .attr("y", -Math.max(r1, r2) - 15)
      .attr("fill", "#64748b")
      .attr("font-size", "14px");

  }, [atom1, atom2, distance]);

  return (
    <div className="w-full bg-slate-100 rounded-xl border border-slate-200 overflow-hidden shadow-inner">
      <svg ref={svgRef} className="w-full h-[200px]" />
    </div>
  );
};

export default MoleculeVisualizer;
