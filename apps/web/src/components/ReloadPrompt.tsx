import { useEffect, useState } from 'react';
import { Workbox } from 'workbox-window';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export function ReloadPrompt() {
  const [offlineReady, setOfflineReady] = useState(false);
  const [needRefresh, setNeedRefresh] = useState(false);
  const [wb, setWb] = useState<Workbox | null>(null);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      const workbox = new Workbox('/sw.js');

      workbox.addEventListener('installed', (event) => {
        if (event.isUpdate) {
          setNeedRefresh(true);
        } else {
          setOfflineReady(true);
        }
      });

      workbox.addEventListener('controlling', () => {
        window.location.reload();
      });

      workbox.register().catch((error) => {
        console.error('Service worker registration failed:', error);
      });

      setWb(workbox);
    }
  }, []);

  const updateServiceWorker = () => {
    if (wb) {
      wb.addEventListener('controlling', () => {
        window.location.reload();
      });
      wb.messageSkipWaiting();
    }
  };

  const close = () => {
    setOfflineReady(false);
    setNeedRefresh(false);
  };

  return (
    <>
      {(offlineReady || needRefresh) && (
        <div className="fixed bottom-4 right-4 z-50 max-w-md">
          <Card className="p-4 shadow-lg border-2">
            <div className="flex flex-col gap-3">
              <div className="text-sm">
                {offlineReady ? (
                  <span className="font-medium text-green-700">
                    App ready to work offline
                  </span>
                ) : (
                  <span className="font-medium text-blue-700">
                    New version available - click to update!
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                {needRefresh && (
                  <Button
                    size="sm"
                    onClick={updateServiceWorker}
                    className="flex-1"
                  >
                    Reload
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={close}
                  className="flex-1"
                >
                  Close
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}
