import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        // Update state so the next render will show the fallback UI.
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        // You can also log the error to an error reporting service
        console.error("Uncaught error:", error, errorInfo);
        this.setState({ errorInfo });
    }

    render() {
        if (this.state.hasError) {
            // You can render any custom fallback UI
            return (
                <div style={{ padding: '2rem', textAlign: 'center', color: '#333' }}>
                    <h1>Something went wrong.</h1>
                    <p>The application encountered an unexpected error.</p>
                    <div style={{
                        marginTop: '1rem',
                        padding: '1rem',
                        background: '#f8d7da',
                        color: '#721c24',
                        borderRadius: '4px',
                        textAlign: 'left',
                        overflow: 'auto',
                        maxHeight: '300px'
                    }}>
                        <p><strong>Error:</strong> {this.state.error && this.state.error.toString()}</p>
                        <details style={{ whiteSpace: 'pre-wrap' }}>
                            <summary>Stack Trace</summary>
                            {this.state.errorInfo && this.state.errorInfo.componentStack}
                        </details>
                    </div>
                    <button
                        onClick={() => window.location.reload()}
                        style={{
                            marginTop: '1rem',
                            padding: '0.5rem 1rem',
                            background: '#007bff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        Reload Page
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
