import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface Problem {
  id: string;
  title: string;
}

export const Home: React.FC = () => {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [solved, setSolved] = useState<Set<string>>(new Set());
  const { user } = useAuth();

  useEffect(() => {
    fetch('http://localhost:3000/problems')
      .then(res => res.json())
      .then(data => setProblems(data))
      .catch(err => console.error('Error fetching problems:', err));
      
    if (user) {
      fetch(`http://localhost:3000/problems/solved/${user}`)
        .then(res => res.json())
        .then(data => setSolved(new Set(data)))
        .catch(err => console.error(err));
    } else {
      setSolved(new Set());
    }
  }, [user]);

  return (
    <main className="container">
      <h1>Mini-Judge Problem Set</h1>
      
      <div className="tabs">
        <Link to="/" className="active">Problems</Link>
      </div>
      
      <h2>Introductory Problems</h2>
      <div className="table-container">
        <table>
          <tbody>
            {problems.map((p) => {
              const isSolved = solved.has(p.id);
              return (
                <tr key={p.id} style={{ backgroundColor: isSolved ? '#e6ffe6' : 'transparent' }}>
                  <td>
                    <Link to={`/problem/${p.id}`}>{p.title}</Link>
                  </td>
                  <td style={{ textAlign: 'right', color: '#888' }}>
                    {isSolved ? '✅' : ''}
                  </td>
                </tr>
              );
            })}
            {problems.length === 0 && (
              <tr>
                <td colSpan={2} style={{ textAlign: 'center', color: '#888' }}>
                  Nenhum problema encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
};
