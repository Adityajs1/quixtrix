import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ExamDashboard = () => {
  const [state, setState] = useState('');
  const [subject, setSubject] = useState('');
  const [grade, setGrade] = useState('');
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch exams on filter change
  useEffect(() => {
    if (state && subject && grade) {
      fetchExams();
    } else {
      setExams([]); // Reset if filters are cleared
    }
  }, [state, subject, grade]);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const response = await axios.get('https://your-api.com/api/exams', {
        params: { state, subject, grade },
      });
      setExams(response.data || []);
    } catch (error) {
      console.error('Error fetching exams:', error);
      setExams([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      {/* Top section */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Exam List</h2>
        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          Create Exam
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <select value={state} onChange={(e) => setState(e.target.value)} className="border px-4 py-2 rounded">
          <option value="">State</option>
          <option value="Karnataka">Karnataka</option>
          <option value="Maharashtra">Maharashtra</option>
        </select>

        <select value={subject} onChange={(e) => setSubject(e.target.value)} className="border px-4 py-2 rounded">
          <option value="">Subject</option>
          <option value="Math">Math</option>
          <option value="English">English</option>
        </select>

        <select value={grade} onChange={(e) => setGrade(e.target.value)} className="border px-4 py-2 rounded">
          <option value="">Grade</option>
          <option value="9">9</option>
          <option value="10">10</option>
        </select>
      </div>

      {/* Loading or Empty State */}
      {loading ? (
        <p>Loading exams...</p>
      ) : exams.length === 0 ? (
        <div className="text-center mt-16">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-xl font-semibold">No exams found</p>
          <p className="text-gray-500">Please select filters to view exams</p>
        </div>
      ) : (
        // Table
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border rounded shadow">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-3">Sno</th>
                <th className="p-3">Question</th>
                <th className="p-3">Type</th>
                <th className="p-3">Difficulty</th>
                <th className="p-3">Reviewers</th>
                <th className="p-3">Options</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((exam, index) => (
                <tr key={exam.id} className="border-t">
                  <td className="p-3">{index + 1}</td>
                  <td className="p-3">{exam.question}</td>
                  <td className="p-3">{exam.type}</td>
                  <td className="p-3">{exam.difficulty}</td>
                  <td className="p-3 flex items-center gap-1">
                    {exam.reviewers.map((r, i) => (
                      <img key={i} src={r.avatar} alt="R" className="w-6 h-6 rounded-full" />
                    ))}
                    <button className="text-purple-600 text-xl font-bold">+</button>
                  </td>
                  <td className="p-3">
                    <button className="text-indigo-600 hover:underline mr-2">✏️</button>
                    <button className="text-red-600 hover:underline">🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Floating create question button */}
      {exams.length > 0 && (
        <button className="fixed bottom-6 left-6 bg-purple-600 text-white px-4 py-2 rounded-full shadow hover:bg-purple-700">
          + Create question
        </button>
      )}
    </div>
  );
};

export default ExamDashboard;
