import { useEffect, useState } from 'react';
import { KitchenSinkPage } from '@/client/pages/kitchen-sink/KitchenSinkPage';
import { WorkspacePage } from '@/client/pages/workspace/WorkspacePage';

export function App() {
    const [pathname, setPathname] = useState(() => window.location.pathname);

    useEffect(() => {
        const onPopState = () => setPathname(window.location.pathname);
        window.addEventListener('popstate', onPopState);
        return () => window.removeEventListener('popstate', onPopState);
    }, []);

    const navigate = (nextPath: string) => {
        if (window.location.pathname === nextPath) return;
        window.history.pushState({}, '', nextPath);
        setPathname(nextPath);
    };

    if (pathname === '/kitchen-sink' || pathname === '/dev/kitchen-sink') {
        return <KitchenSinkPage onNavigateHome={() => navigate('/')} />;
    }

    return (
        <WorkspacePage
            onNavigateKitchenSink={() => navigate('/kitchen-sink')}
        />
    );
}
