import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { useAuth } from '../contexts/AuthContext';

interface Problem {
  id: string;
  title: string;
  description: string;
  timeLimitMs: number;
  memoryLimitMb: number;
  testCases?: {
    id: string;
    input: string;
    expectedOutput: string;
    isSample: boolean;
  }[];
}

interface TestResult {
  testCaseId: string;
  index: number;
  status: string;
  timeMs: number;
  isSample: boolean;
}

export const ProblemDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { userId } = useAuth();
  
  const [problem, setProblem] = useState<Problem | null>(null);
  const [code, setCode] = useState<string>('# Write your code here\n');
  const [language, setLanguage] = useState<string>('PYTHON');
  
  const [status, setStatus] = useState<{ state: string, text: string } | null>(null);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'task' | 'submit' | 'result'>('task');
  const pollInterval = useRef<number | null>(null);

  useEffect(() => {
    // Fetch problem details
    fetch(`http://localhost:3000/problems/${id}`)
      .then(res => res.json())
      .then(data => setProblem(data))
      .catch(err => console.error('Error fetching problem', err));
      
    // Fetch latest submission to prefill editor
    if (userId) {
      fetch(`http://localhost:3000/submissions/my-latest/${id}/${userId}`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data && data.code) {
            setCode(data.code);
            setLanguage(data.language);
            if (data.testResults) {
              setTestResults(data.testResults);
            }
          }
        })
        .catch(err => console.error(err));
    }
      
    return () => {
      if (pollInterval.current) clearInterval(pollInterval.current);
    };
  }, [id, userId]);

  const handleSubmit = async () => {
    if (!userId) {
      alert('Você precisa estar logado para submeter!');
      return;
    }
    
    setIsSubmitting(true);
    setStatus(null);
    setTestResults([]);
    setActiveTab('result'); // Switch to results tab immediately

    try {
      const res = await fetch('http://localhost:3000/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, problemId: id, code, language })
      });
      const data = await res.json();
      
      if (data.id) {
        startPolling(data.id);
      }
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
      setStatus({ state: 'wrong', text: 'Error submitting.' });
    }
  };

  const startPolling = (subId: string) => {
    setStatus({ state: 'pending', text: 'Judging... (PENDING)' });
    
    pollInterval.current = window.setInterval(async () => {
      try {
        const res = await fetch(`http://localhost:3000/submissions/${subId}`);
        const data = await res.json();
        
        if (data.status !== 'PENDING') {
          clearInterval(pollInterval.current!);
          setIsSubmitting(false);
          setTestResults(data.testResults || []);
          
          if (data.status === 'ACCEPTED') {
            setStatus({ state: 'accepted', text: `ACCEPTED! Execution time: ${data.executionTimeMs}ms` });
          } else {
            setStatus({ state: 'wrong', text: `Verdict: ${data.status} (Execution time: ${data.executionTimeMs}ms)` });
          }
        }
      } catch (err) {
        console.error(err);
      }
    }, 1000);
  };

  if (!problem) return <div className="container">Loading...</div>;

  const monacoLanguage = language === 'PYTHON' ? 'python' : (language === 'CPP' ? 'cpp' : 'haskell');

  return (
    <main className="container">
      <h1>{problem.title}</h1>
      
      <div className="tabs" style={{ marginBottom: '20px' }}>
        <span className={activeTab === 'task' ? 'active' : ''} onClick={() => setActiveTab('task')} style={{ cursor: 'pointer', marginRight: '15px' }}>Task</span>
        <span className={activeTab === 'submit' ? 'active' : ''} onClick={() => setActiveTab('submit')} style={{ cursor: 'pointer', marginRight: '15px' }}>Submit</span>
        <span className={activeTab === 'result' ? 'active' : ''} onClick={() => setActiveTab('result')} style={{ cursor: 'pointer' }}>Result</span>
      </div>

      {activeTab === 'task' && (
        <>
          <div className="problem-meta">
            <p><strong>Time limit:</strong> {(problem.timeLimitMs / 1000).toFixed(2)} s</p>
            <p><strong>Memory limit:</strong> {problem.memoryLimitMb} MB</p>
          </div>

          <div className="problem-statement">
            {problem.description}
            
            {problem.testCases && problem.testCases.filter(tc => tc.isSample).map((tc, index) => (
              <div key={tc.id} className="sample-test-case">
                <h3>Input</h3>
                <pre><code>{tc.input}</code></pre>
                
                <h3>Output</h3>
                <pre><code>{tc.expectedOutput}</code></pre>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'submit' && (
        <div style={{ marginTop: '10px' }}>
          <div style={{ marginBottom: '15px' }}>
            <select 
              className="form-control" 
              style={{ width: 'auto' }}
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="PYTHON">Python 3</option>
              <option value="CPP">C++ (g++)</option>
              <option value="HASKELL">Haskell (ghc)</option>
            </select>
          </div>
          
          <div style={{ border: '1px solid #ccc', height: '500px', marginBottom: '15px' }}>
            <Editor
              height="100%"
              language={monacoLanguage}
              theme="vs-light"
              value={code}
              onChange={(val) => setCode(val || '')}
              options={{ minimap: { enabled: false }, fontSize: 14 }}
            />
          </div>

          <button 
            className="btn btn-primary" 
            onClick={handleSubmit} 
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      )}

      {activeTab === 'result' && (
        <div style={{ marginTop: '10px' }}>
          {status ? (
            <div className={`status-box status-${status.state}`} style={{ marginBottom: '20px' }}>
              {status.text}
            </div>
          ) : (
            <p style={{ color: '#888' }}>{isSubmitting ? 'Submitting code...' : 'Nenhum resultado recente.'}</p>
          )}

          {testResults.length > 0 && (
            <div>
              <h3>Test Cases</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '15px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f9f9f9', borderBottom: '1px solid #ddd' }}>
                    <th style={{ padding: '10px', textAlign: 'left' }}>#</th>
                    <th style={{ padding: '10px', textAlign: 'left' }}>Type</th>
                    <th style={{ padding: '10px', textAlign: 'left' }}>Verdict</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {testResults.map((tr) => (
                    <tr key={tr.testCaseId} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '10px' }}>{tr.index}</td>
                      <td style={{ padding: '10px' }}>{tr.isSample ? 'Sample' : 'Hidden'}</td>
                      <td style={{ padding: '10px', color: tr.status === 'ACCEPTED' ? 'green' : 'red', fontWeight: 'bold' }}>
                        {tr.status}
                      </td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{tr.timeMs} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </main>
  );
};
