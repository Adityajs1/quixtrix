import React, { useEffect, useState } from 'react';
import axios from 'axios';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('teachers');
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState('');

  useEffect(() => {
    const authToken = localStorage.getItem('accessToken');
    if (!authToken) {
      console.error('Token not found');
      return;
    }
    setToken(authToken);
    fetchData(authToken);
  }, []);

  const fetchData = async (authToken) => {
    try {
      setLoading(true);
      const [teacherRes, studentRes] = await Promise.all([
        axios.get('https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts/teachers', {
          headers: { Authorization: `Bearer ${authToken}` }
        }),
        axios.get('https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts/students', {
          headers: { Authorization: `Bearer ${authToken}` }
        })
      ]);
      setTeachers(teacherRes.data.teachers || []);
      setStudents(studentRes.data.students || []);
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id, type) => {
    const endpoint = type === 'teacher' ? 'teachers' : 'students';
    try {
      await axios.patch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts/${endpoint}/${id}/approve`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchData(token);
    } catch (error) {
      console.error('Approve error:', error);
    }
  };

  const handleDelete = async (id, type) => {
    const endpoint = type === 'teacher' ? 'teachers' : 'students';
    try {
      await axios.delete(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts/${endpoint}/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchData(token);
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const renderUserCards = (users, type) => {
    return users.map(user => (
      <div key={user.id} style={styles.card}>
        <h3>{user.fullName}</h3>
        <p>Email: {user.emailAddress}</p>
        <p>Status: {user.status}</p>
        <div style={styles.buttonGroup}>
          <button
            onClick={() => handleApprove(user.id, type)}
            disabled={user.status === 'approved'}
            style={styles.approveBtn}
          >
            {user.status === 'approved' ? 'Approved' : 'Approve'}
          </button>
          <button
            onClick={() => handleDelete(user.id, type)}
            style={styles.deleteBtn}
          >
            Delete
          </button>
        </div>
      </div>
    ));
  };

  return (
    <div style={styles.container}>
      <h1>Admin Dashboard</h1>

      <div style={styles.tabs}>
        <button
          onClick={() => setActiveTab('teachers')}
          style={activeTab === 'teachers' ? styles.activeTab : styles.tab}
        >
          Teachers
        </button>
        <button
          onClick={() => setActiveTab('students')}
          style={activeTab === 'students' ? styles.activeTab : styles.tab}
        >
          Students
        </button>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div style={styles.cardsContainer}>
          {activeTab === 'teachers' ? renderUserCards(teachers, 'teacher') : renderUserCards(students, 'student')}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '2rem',
    fontFamily: 'Arial'
  },
  tabs: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1.5rem'
  },
  tab: {
    padding: '0.5rem 1rem',
    backgroundColor: '#eee',
    border: '1px solid #ccc',
    cursor: 'pointer'
  },
  activeTab: {
    padding: '0.5rem 1rem',
    backgroundColor: '#333',
    color: 'white',
    border: '1px solid #333',
    cursor: 'pointer'
  },
  cardsContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1rem'
  },
  card: {
    width: '250px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '1rem',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
  },
  buttonGroup: {
    marginTop: '1rem',
    display: 'flex',
    gap: '0.5rem'
  },
  approveBtn: {
    backgroundColor: '#4CAF50',
    color: 'white',
    padding: '0.4rem 0.8rem',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  deleteBtn: {
    backgroundColor: '#f44336',
    color: 'white',
    padding: '0.4rem 0.8rem',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  }
};

export default AdminDashboard;
