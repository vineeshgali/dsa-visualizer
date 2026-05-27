"use client";

import { useState, useEffect } from "react";
import styles from "./page.module.css";
import { Play, Settings, Loader2, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import TreeVisualizer, { TreeNodeData } from "@/components/TreeVisualizer";

type Tab = "tree" | "code" | "explanation";

export default function Home() {
  const [problem, setProblem] = useState("");
  const [language, setLanguage] = useState("Python 3");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [solutions, setSolutions] = useState<{ bruteForce: string; better: string; optimal: string } | null>(null);
  const [explanation, setExplanation] = useState<string[]>([]);
  const [trees, setTrees] = useState<{ bruteForce: TreeNodeData; better: TreeNodeData; optimal: TreeNodeData } | null>(null);
  
  const [activeTab, setActiveTab] = useState<Tab>("tree");
  const [activeCodeTab, setActiveCodeTab] = useState<"bruteForce" | "better" | "optimal">("optimal");
  const [activeTreeTab, setActiveTreeTab] = useState<"bruteForce" | "better" | "optimal">("optimal");
  const [generationTime, setGenerationTime] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.2, 2));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.2, 0.4));
  const handleZoomReset = () => setZoomLevel(1);

  // Load from local storage on mount
  useEffect(() => {
    const savedSolutions = localStorage.getItem("dsa_solutions");
    const savedExplanation = localStorage.getItem("dsa_explanation");
    const savedTrees = localStorage.getItem("dsa_trees");
    const savedProblem = localStorage.getItem("dsa_problem");
    const savedLang = localStorage.getItem("dsa_language");
    
    if (savedSolutions) setSolutions(JSON.parse(savedSolutions));
    if (savedExplanation) setExplanation(JSON.parse(savedExplanation));
    if (savedTrees) setTrees(JSON.parse(savedTrees));
    if (savedProblem) setProblem(savedProblem);
    if (savedLang) setLanguage(savedLang);
  }, []);

  // Save to local storage on change
  useEffect(() => {
    if (solutions) localStorage.setItem("dsa_solutions", JSON.stringify(solutions));
    if (explanation.length > 0) localStorage.setItem("dsa_explanation", JSON.stringify(explanation));
    if (trees) localStorage.setItem("dsa_trees", JSON.stringify(trees));
    if (problem) localStorage.setItem("dsa_problem", problem);
    if (language) localStorage.setItem("dsa_language", language);
  }, [solutions, explanation, trees, problem, language]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setGenerationTime((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [loading]);

  const handleReset = () => {
    setProblem("");
    setTrees(null);
    setSolutions(null);
    setExplanation([]);
    setError("");
    setGenerationTime(0);
  };

  const handleGenerate = async () => {
    if (!problem.trim()) return;
    
    setLoading(true);
    setGenerationTime(0);
    setError("");
    setTrees(null);
    setSolutions(null);
    setExplanation([]);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problem, language }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to generate");
      }

      setSolutions(data.solutions || null);
      setExplanation(data.explanation || []);
      setTrees(data.trees || null);
      setActiveTab("tree"); // Default to tree view after generating
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>
          DSA Visualizer
        </div>
        <div>
          <button className="secondary-button" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Settings size={16} /> Settings
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <main className={styles.mainLayout}>
        {/* Sidebar */}
        <aside className={styles.sidebar}>
          <h2 className={styles.sidebarTitle}>Problem Configuration</h2>
          
          <textarea 
            className={`input-field ${styles.problemInput}`}
            placeholder="e.g. Sort the array [5, 2, 9, 1] using Merge Sort"
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
          />
          
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: 500 }}>
              Target Language
            </label>
            <select 
              className="input-field" 
              style={{ width: '100%', cursor: 'pointer', appearance: 'none', background: 'var(--bg-color) url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23A1A1AA%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E") no-repeat right 12px top 50%', backgroundSize: '10px' }}
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="Python 3">Python 3</option>
              <option value="C++">C++</option>
              <option value="Java">Java</option>
              <option value="JavaScript">JavaScript</option>
            </select>
          </div>
          
          <div style={{ display: 'flex', gap: '12px', marginTop: 'auto' }}>
            <button 
              className="secondary-button" 
              style={{ width: '35%', justifyContent: 'center' }}
              onClick={handleReset}
              disabled={loading}
            >
              Clear All
            </button>
            <button 
              className="primary-button" 
              style={{ width: '65%', justifyContent: 'center' }}
              onClick={handleGenerate}
              disabled={loading || !problem.trim()}
            >
              {loading ? "Processing..." : "Visualize"}
            </button>
          </div>
          
          {error && <p style={{ color: '#ef4444', marginTop: '12px', fontSize: '0.85rem' }}>{error}</p>}
        </aside>

        {/* Visualizer Area */}
        <section className={styles.visualizerArea}>
          <div className={styles.tabsHeader}>
            <button 
              className={`${styles.tab} ${activeTab === 'tree' ? styles.active : ''}`}
              onClick={() => setActiveTab('tree')}
            >
              Execution Tree
            </button>
            <button 
              className={`${styles.tab} ${activeTab === 'explanation' ? styles.active : ''}`}
              onClick={() => setActiveTab('explanation')}
            >
              Step-by-Step
            </button>
            <button 
              className={`${styles.tab} ${activeTab === 'code' ? styles.active : ''}`}
              onClick={() => setActiveTab('code')}
            >
              Source Code
            </button>
          </div>
          
          <div className={styles.canvas}>
             {activeTab === 'tree' && (
               <>
                 {trees && (
                   <div className={styles.zoomControls}>
                     <button className={styles.zoomButton} onClick={handleZoomOut} title="Zoom Out"><ZoomOut size={18} /></button>
                     <button className={styles.zoomButton} onClick={handleZoomReset} title="Reset Zoom"><RotateCcw size={16} /></button>
                     <button className={styles.zoomButton} onClick={handleZoomIn} title="Zoom In"><ZoomIn size={18} /></button>
                   </div>
                 )}
                 <div className={styles.scrollViewport} style={{ textAlign: 'center' }}>
                   {trees ? (
                     <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                       <div className={styles.codeSubTabs} style={{ marginTop: '24px', flexShrink: 0 }}>
                         <button 
                           className={`${styles.codeSubTab} ${activeTreeTab === 'bruteForce' ? styles.activeCodeSubTab : ''}`}
                           onClick={() => setActiveTreeTab('bruteForce')}
                         >
                           Brute Force
                         </button>
                         <button 
                           className={`${styles.codeSubTab} ${activeTreeTab === 'better' ? styles.activeCodeSubTab : ''}`}
                           onClick={() => setActiveTreeTab('better')}
                         >
                           Better
                         </button>
                         <button 
                           className={`${styles.codeSubTab} ${activeTreeTab === 'optimal' ? styles.activeCodeSubTab : ''}`}
                           onClick={() => setActiveTreeTab('optimal')}
                         >
                           Optimal
                         </button>
                       </div>
                       <div style={{ zoom: zoomLevel, padding: '40px', display: 'inline-block', minWidth: '100%', boxSizing: 'border-box' }}>
                         <TreeVisualizer data={trees[activeTreeTab]} />
                       </div>
                     </div>
                   ) : loading ? (
                     <div className={styles.placeholderContent}>
                        <p>Tracing execution... ({generationTime}s)</p>
                     </div>
                   ) : (
                     <p className={styles.placeholderContent}>
                       Enter a problem on the left to start tracing.
                     </p>
                   )}
                 </div>
               </>
             )}

             {activeTab === 'explanation' && (
               explanation.length > 0 ? (
                 <div className={styles.scrollViewport} style={{ padding: '24px' }}>
                   <ul style={{ listStyle: 'decimal', paddingLeft: '24px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '16px', lineHeight: '1.6' }}>
                     {explanation.map((step, idx) => (
                       <li key={idx}>
                         <strong style={{ color: 'var(--text-primary)' }}>Step {idx + 1}:</strong> {step}
                       </li>
                     ))}
                   </ul>
                 </div>
               ) : loading ? (
                 <div className={styles.placeholderContent}>
                    <Loader2 size={32} style={{ animation: "spin 1s linear infinite", color: "var(--text-secondary)" }} />
                    <p>Writing step-by-step logic... ({generationTime}s)</p>
                 </div>
               ) : (
                 <p className={styles.placeholderContent}>
                   Step-by-step explanation will appear here.
                 </p>
               )
             )}

             {activeTab === 'code' && (
               solutions ? (
                 <div className={styles.codeContainer}>
                   <div className={styles.codeSubTabs}>
                     <button 
                       className={`${styles.codeSubTab} ${activeCodeTab === 'bruteForce' ? styles.activeCodeSubTab : ''}`}
                       onClick={() => setActiveCodeTab('bruteForce')}
                     >
                       Brute Force
                     </button>
                     <button 
                       className={`${styles.codeSubTab} ${activeCodeTab === 'better' ? styles.activeCodeSubTab : ''}`}
                       onClick={() => setActiveCodeTab('better')}
                     >
                       Better
                     </button>
                     <button 
                       className={`${styles.codeSubTab} ${activeCodeTab === 'optimal' ? styles.activeCodeSubTab : ''}`}
                       onClick={() => setActiveCodeTab('optimal')}
                     >
                       Optimal
                     </button>
                   </div>
                   <pre className={styles.codeBlock}>
                     <code>{solutions[activeCodeTab]}</code>
                   </pre>
                 </div>
               ) : loading ? (
                 <div className={styles.placeholderContent}>
                    <Loader2 size={32} style={{ animation: "spin 1s linear infinite", color: "var(--text-secondary)" }} />
                    <p>Writing optimal code... ({generationTime}s)</p>
                 </div>
               ) : (
                 <p className={styles.placeholderContent}>
                   Code will appear here after tracing is complete.
                 </p>
               )
             )}
             <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
          </div>
        </section>
      </main>
    </div>
  );
}
