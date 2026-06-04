import { useState } from 'react';
import './App.css';

const DEMO_USER = {
  email: 'pacient@test.ro',
  password: '1234',
  name: 'Pacient demo',
  role: 'Pacient',
  userId: 1,
};

const initialVitals = [
  { time: '08:00', heartRate: 72, temperature: 36.5, humidity: 54, gas: 0 },
  { time: '10:00', heartRate: 76, temperature: 36.6, humidity: 55, gas: 0 },
  { time: '12:00', heartRate: 82, temperature: 36.7, humidity: 53, gas: 0 },
  { time: '14:00', heartRate: 78, temperature: 36.8, humidity: 56, gas: 0 },
  { time: '16:00', heartRate: 88, temperature: 36.9, humidity: 58, gas: 1 },
  { time: '18:00', heartRate: 74, temperature: 36.6, humidity: 57, gas: 0 },
];

const initialTasks = [
  {
    id: 1,
    title: 'Administrare Vitamina D',
    description: 'Dimineața, după masă',
    done: true,
    completedAt: '08:15',
  },
  {
    id: 2,
    title: 'Plimbare 15 minute',
    description: 'Recomandare activitate fizică',
    done: false,
    completedAt: null,
  },
  {
    id: 3,
    title: 'Măsurare tensiune',
    description: 'Valoare introdusă manual',
    done: false,
    completedAt: null,
  },
];

const initialAlerts = [
  {
    id: 1,
    type: 'Gaz detectat',
    severity: 'Ridicată',
    message: 'Senzorul de gaz a detectat o valoare peste prag.',
    status: 'Activă',
    time: '16:02',
  },
  {
    id: 2,
    type: 'Puls crescut',
    severity: 'Medie',
    message: 'Pulsul a depășit limita recomandată pentru scurt timp.',
    status: 'Monitorizare',
    time: '12:10',
  },
];

function App() {
  const [page, setPage] = useState('login');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [vitals, setVitals] = useState(initialVitals);
  const [tasks, setTasks] = useState(initialTasks);
  const [alerts, setAlerts] = useState(initialAlerts);
  const [manualValues, setManualValues] = useState([
    {
      id: 1,
      type: 'Greutate',
      value: '70',
      unit: 'kg',
      time: '09:00',
    },
    {
      id: 2,
      type: 'Tensiune',
      value: '120/80',
      unit: 'mmHg',
      time: '09:10',
    },
  ]);

  const goTo = (nextPage) => {
    setPage(nextPage);
  };

  const login = () => {
    setIsLoggedIn(true);
    setPage('dashboard');
  };

  const logout = () => {
    setIsLoggedIn(false);
    setPage('login');
  };

  const toggleTask = (taskId) => {
    const now = new Date();
    const hour = now.toLocaleTimeString('ro-RO', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              done: !task.done,
              completedAt: !task.done ? hour : null,
            }
          : task
      )
    );

    /*
    Când backend-ul este gata:
    fetch('https://careassist.ro/api/tasks', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        task_id: taskId,
        status: true
      })
    });
    */
  };

  const addManualValue = (newValue) => {
    setManualValues((currentValues) => [
      {
        id: Date.now(),
        ...newValue,
      },
      ...currentValues,
    ]);

    /*
    Când backend-ul este gata:
    fetch('https://careassist.ro/api/measurements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: DEMO_USER.userId,
        type: newValue.type,
        value: newValue.value,
        time: new Date().toISOString()
      })
    });
    */
  };

  const sendSOS = () => {
    const now = new Date();
    const hour = now.toLocaleTimeString('ro-RO', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const sosAlert = {
      id: Date.now(),
      type: 'SOS Emergency',
      severity: 'Critică',
      message: 'Pacientul a declanșat alarma de urgență.',
      status: 'Activă',
      time: hour,
    };

    setAlerts((currentAlerts) => [sosAlert, ...currentAlerts]);

    alert('SOS trimis către dispecerat.');

    /*
    Când backend-ul este gata:
    fetch('https://careassist.ro/api/sos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: DEMO_USER.userId,
        lat: 45.7489,
        long: 21.2087
      })
    });
    */
  };

  if (!isLoggedIn && page === 'login') {
    return <LoginScreen onLogin={login} />;
  }

  return (
    <div className="app-background">
      <div className="mobile-frame">
        <AppHeader user={DEMO_USER} onLogout={logout} />

        {page === 'dashboard' && (
          <Dashboard
            vitals={vitals}
            tasks={tasks}
            alerts={alerts}
            onToggleTask={toggleTask}
            onNavigate={goTo}
          />
        )}

        {page === 'measurements' && (
          <AddMeasurement
            onBack={() => goTo('dashboard')}
            onSave={addManualValue}
          />
        )}

        {page === 'alerts' && (
          <AlertsPage
            alerts={alerts}
            onBack={() => goTo('dashboard')}
          />
        )}

        {page === 'history' && (
          <HistoryPage
            vitals={vitals}
            manualValues={manualValues}
            onBack={() => goTo('dashboard')}
          />
        )}

        {page === 'sos' && (
          <SOSPage
            onBack={() => goTo('dashboard')}
            onSendSOS={sendSOS}
          />
        )}

        <BottomNavigation activePage={page} onNavigate={goTo} />
      </div>
    </div>
  );
}

function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('pacient@test.ro');
  const [password, setPassword] = useState('1234');

  const handleLogin = () => {
    if (email === DEMO_USER.email && password === DEMO_USER.password) {
      onLogin();
    } else {
      alert('Date incorecte. Folosește: pacient@test.ro / 1234');
    }
  };

  return (
    <div className="app-background">
      <div className="mobile-frame login-frame">
        <div className="login-logo">♡</div>

        <h1 className="login-title">CareAssist</h1>
        <p className="login-subtitle">
          Platformă de teleasistență pentru pacient și îngrijitor
        </p>

        <div className="login-card">
          <label>Email</label>
          <input
            type="email"
            placeholder="Introdu emailul"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <label>Parolă</label>
          <input
            type="password"
            placeholder="Introdu parola"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <button className="primary-button" onClick={handleLogin}>
            Intră în aplicație
          </button>

          <p className="demo-text">
            Cont demo: pacient@test.ro / 1234
          </p>
        </div>

<p className="help-text">
          Ai nevoie de ajutor? Contactează dispeceratul CareAssist.
        </p>
      </div>
    </div>
  );
}

function AppHeader({ user, onLogout }) {
  return (
    <header className="app-header">
      <div>
        <h2>CareAssist</h2>
        <p>{user.name} • {user.role}</p>
      </div>

      <button className="logout-button" onClick={onLogout}>
        Ieșire
      </button>
    </header>
  );


}

function Dashboard({
  vitals,
  tasks,
  alerts,
  onToggleTask,
  onNavigate,
}) {
  const lastVital = vitals[vitals.length - 1];
  const activeAlerts = alerts.filter((alert) => alert.status === 'Activă');

  return (
    <main className="content">

<section className="connection-card">
        <div>
          <span className="green-dot">●</span>
          <strong>Sistem conectat</strong>
        </div>
        <p>Ultima sincronizare: {lastVital.time}</p>
      </section>

      <section className="section">
        <div className="section-header">
          <h3>My Vitals</h3>
          <button onClick={() => onNavigate('history')}>Istoric</button>
        </div>

        <div className="vitals-grid">
          <VitalCard
            icon="❤️"
            label="Puls"
            value={lastVital.heartRate}
            unit="BPM"
            status={lastVital.heartRate > 100 ? 'Atenție' : 

'Normal'}
          />

          <VitalCard
            icon="🌡️"
            label="Temperatură"
            value={lastVital.temperature}
            unit="°C"
            status="Normal"
          />

          <VitalCard
            icon="💧"
            label="Umiditate"
            value={lastVital.humidity}
            unit="%"
            status="Normal"
          />

<VitalCard
            icon="🧯"
            label="Gaz"
            value={lastVital.gas === 1 ? 'Detectat' : 'OK'}
            unit=""
            status={lastVital.gas === 1 ? 'Alertă' : 'Normal'}
          />
        </div>
      </section>

      <section className="section">
        <h3>Grafice evoluție</h3>

        <div className="chart-card">
          <div className="chart-title">
            <span>❤️ Puls 24h</span>
            <small>Prag alertă: 120 BPM</small>
          </div>
          <LineChart
            data={vitals.map((item) => item.heartRate)}
            labels={vitals.map((item) => item.time)}

color="#e53935"
            max={130}
          />
        </div>

        <div className="chart-card">
          <div className="chart-title">
            <span>🌡️ Temperatură ambientală</span>
            <small>Monitorizare cameră</small>
          </div>
          <LineChart
            data={vitals.map((item) => item.temperature * 10)}
            labels={vitals.map((item) => item.time)}
            color="#0b6bcb"
            max={400}
          />
        </div>

        <div className="chart-card">
          <div className="chart-title">
            <span>💧 Umiditate</span>
            <small>Valori ambientale</small>

</div>
          <LineChart
            data={vitals.map((item) => item.humidity)}
            labels={vitals.map((item) => item.time)}
            color="#009688"
            max={100}
          />
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <h3>Today's Tasks</h3>
          <span className="pill">
            {tasks.filter((task) => task.done).length}/{tasks.length}
          </span>
        </div>

        <div className="tasks-list">
          {tasks.map((task) => (
            <button

key={task.id}
              className={`task-item ${task.done ? 'task-done' : ''}`}
              onClick={() => onToggleTask(task.id)}
            >
              <span className="checkbox">
                {task.done ? '☑' : '☐'}
              </span>

              <span className="task-info">
                <strong>{task.title}</strong>
                <small>{task.description}</small>
                {task.completedAt && (
                  <small>Confirmat la {task.completedAt}</small>
                )}
              </span>
            </button>
          ))}
        </div>

</section>

      <section className="section actions-section">
        <button
          className="secondary-button"
          onClick={() => onNavigate('measurements')}
        >
          + Introducere manuală date
        </button>

        <button
          className="secondary-button"
          onClick={() => onNavigate('alerts')}
        >
          Vezi alerte active ({activeAlerts.length})
        </button>

        <button
          className="sos-button"
          onClick={() => onNavigate('sos')}
        >
          SOS EMERGENCY

</button>
      </section>
    </main>
  );
}

function VitalCard({ icon, label, value, unit, status }) {
  const isAlert = status === 'Alertă' || status === 'Atenție';

  return (
    <div className={`vital-card ${isAlert ? 'vital-alert' : ''}`}>
      <span className="vital-icon">{icon}</span>
      <p>{label}</p>
      <strong>
        {value} <small>{unit}</small>
      </strong>
      <span className="status-label">{status}</span>
    </div>
  );
}

function LineChart({ data, labels, color, max }) {
  const width = 320;
  const height = 150;
  const padding = 24;

  const points = data.map((value, index) => {
    const x =
      padding +
      (index * (width - padding * 2)) / (data.length - 1);

    const y =
      height -
      padding -
      (value / max) * (height - padding * 2);

    return `${x},${y}`;
  });

  return (
    <div className="chart-wrapper">
      <svg

className="chart"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
      >
        <line x1="24" y1="25" x2="296" y2="25" className="grid-line" />
        <line x1="24" y1="75" x2="296" y2="75" className="grid-line" />
        <line x1="24" y1="125" x2="296" y2="125" className="grid-line" />

        <polyline
          points={points.join(' ')}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((point, index) => {
          const [x, y] = point.split(',');

return (
            <circle
              key={index}
              cx={x}
              cy={y}
              r="4"
              fill={color}
            />
          );
        })}
      </svg>

      <div className="chart-labels">
        {labels.map((label) => (
          <span key={label}>{label}</span>

))}
      </div>
    </div>
  );
}

function AddMeasurement({ onBack, onSave }) {
  const [type, setType] = useState('Greutate');
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState('kg');

  const save = () => {
    if (!type || !value) {
      alert('Completează toate câmpurile.');
      return;
    }

    if (type !== 'Tensiune') {
      const numericValue = Number(value);

      if (Number.isNaN(numericValue) || numericValue <= 0) {
        alert('Valoarea trebuie să fie un număr pozitiv.');

 return;
      }
    }

    const time = new Date().toLocaleTimeString('ro-RO', {
      hour: '2-digit',
      minute: '2-digit',
    });

    onSave({
      type,
      value,
      unit,
      time,
    });

    alert('Date salvate cu succes.');
    setValue('');
  };

  const updateType = (selectedType) => {

setType(selectedType);

    if (selectedType === 'Greutate') setUnit('kg');
    if (selectedType === 'Glicemie') setUnit('mg/dL');
    if (selectedType === 'Tensiune') setUnit('mmHg');
  };

  return (

<main className="content">
      <button className="back-button" onClick={onBack}>
        ← Înapoi
      </button>

      <section className="form-card">
        <h3>Introducere manuală parametri</h3>
        <p>
          Pacientul sau îngrijitorul poate introduce valori care nu sunt
          citite automat de senzori.
        </p>

        <label>Tip măsurătoare</label>
        <select
          value={type}

onChange={(event) => updateType(event.target.value)}
        >
          <option>Greutate</option>
          <option>Glicemie</option>
          <option>Tensiune</option>
        </select>

        <label>Valoare</label>
        <input
          value={value}
          placeholder={
            type === 'Tensiune'
              ? 'Ex: 120/80'
              : 'Introdu valoarea numerică'
          }
          onChange={(event) => setValue(event.target.value)}
        />

        <label>Unitate</label>
        <input
          value={unit}

 onChange={(event) => setUnit(event.target.value)}
        />

        <button className="primary-button" onClick={save}>
          Salvează date
        </button>
      </section>
    </main>
  );
}

function AlertsPage({ alerts, onBack }) {
  return (
    <main className="content">
      <button className="back-button" onClick={onBack}>
        ← Înapoi
      </button>

      <section className="section">
        <h3>Alerte și notificări</h3>

        <div className="alerts-list">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`alert-card ${
                alert.severity === 'Critică' || alert.severity === 'Ridicată'
                  ? 'alert-danger'
                  : ''
              }`}
            >
              <div className="alert-top">
                <strong>{alert.type}</strong>
                <span>{alert.time}</span>
              </div>

              <p>{alert.message}</p>

              <div className="alert-footer">
                <span>Severitate: {alert.severity}</span>
                <span>Status: {alert.status}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
  

function HistoryPage({ vitals, manualValues, onBack }) {
  return (
    <main className="content">
      <button className="back-button" onClick={onBack}>

← Înapoi
      </button>

      <section className="section">
        <h3>Istoric parametri</h3>

        <div className="history-list">
          {vitals.map((item, index) => (
            <div className="history-item" key={index}>
              <strong>{item.time}</strong>
              <span>Puls: {item.heartRate} BPM</span>
              <span>Temp: {item.temperature} °C</span>
              <span>Umiditate: {item.humidity}%</span>
              <span>Gaz: {item.gas === 1 ? 'Detectat' : 'OK'}</span>
            </div>
          ))}
        </div>

 </section>

      <section className="section">
        <h3>Valori introduse manual</h3>

        <div className="history-list">
          {manualValues.map((item) => (
            <div className="history-item" key={item.id}>
              <strong>{item.type}</strong>
              <span>
                {item.value} {item.unit}
              </span>
              <span>Ora: {item.time}</span>
            </div>
          ))}
        </div>
      </section>
    </main>

  );
}

function SOSPage({ onBack, onSendSOS }) {
  return (
    <main className="content sos-page">
      <button className="back-button" onClick={onBack}>
        ← Înapoi
      </button>

      <section className="sos-panel">
        <h3>Modul Urgență</h3>
        <p>
          Apasă butonul doar în cazul unei situații critice. Sistemul va
          trimite alarma către dispecerat.
        </p>

        <button className="big-sos-button" onClick={onSendSOS}>
          <span>SOS</span>
          <small>EMERGENCY</small>

 </button>
      </section>
    </main>
  );
}

function BottomNavigation({ activePage, onNavigate }) {
  return (
    <nav className="bottom-nav">
      <button
        className={activePage === 'dashboard' ? 'active' : ''}
        onClick={() => onNavigate('dashboard')}
      >
        <span>⌂</span>
        Home
      </button>

      <button
        className={activePage === 'history' ? 'active' : ''}
        onClick={() => onNavigate('history')}
      >
        <span>⌁</span>
          Istoric
      </button>

      <button
        className={activePage === 'alerts' ? 'active' : ''}
        onClick={() => onNavigate('alerts')}
      >
        <span>!</span>
        Alerte
      </button>
    </nav>
  );
}

export default App;
