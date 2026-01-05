import { ConnectForm } from './components/ConnectForm';
import { MapPage } from './pages/MapPage';

function SocketMapApp() {
  return (
    <>
      <ConnectForm onSubmit={() => {}} />
      <MapPage />
    </>
  );
}

export default SocketMapApp;
