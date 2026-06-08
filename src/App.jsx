import { useState } from 'react';
import { COURSES } from './data/questions';
import Home from './pages/Home';
import Instructions from './pages/Instructions';
import CameraCheck from './pages/CameraCheck';
import Test from './pages/Test';
import Result from './pages/Result';
import Certificate from './pages/Certificate';

export default function App() {
  const [page, setPage] = useState('home');
  const [candidate, setCandidate] = useState(null);
  const [course, setCourse] = useState(null);
  const [cameraStream, setCameraStream] = useState(null);
  const [testResult, setTestResult] = useState(null);

  const handleStart = (data) => {
    setCandidate({ name: data.name, email: data.email });
    setCourse(COURSES.find(c => c.id === data.courseId));
    setPage('instructions');
  };

  const handleAgree = () => setPage('camera');
  const handleCameraReady = (stream) => { setCameraStream(stream); setPage('test'); };
  const handleCameraDenied = () => setPage('home');
  const handleSubmit = (result) => { setTestResult(result); setPage('result'); };
  const handleCertificate = () => setPage('certificate');
  const handleRetry = () => {
    if (cameraStream) cameraStream.getTracks().forEach(t => t.stop());
    setCameraStream(null); setTestResult(null); setCandidate(null); setCourse(null); setPage('home');
  };

  return (
    <>
      {page === 'home' && <Home onStart={handleStart} />}
      {page === 'instructions' && <Instructions candidate={candidate} course={course} onAgree={handleAgree} onBack={() => setPage('home')} />}
      {page === 'camera' && <CameraCheck onReady={handleCameraReady} onDenied={handleCameraDenied} />}
      {page === 'test' && <Test candidate={candidate} course={course} cameraStream={cameraStream} onSubmit={handleSubmit} />}
      {page === 'result' && <Result candidate={candidate} course={course} result={testResult} onCertificate={handleCertificate} onRetry={handleRetry} />}
      {page === 'certificate' && <Certificate candidate={candidate} course={course} result={testResult} />}
    </>
  );
}
