import { Component, type ErrorInfo, type ReactNode } from 'react';

type Props={children:ReactNode};
type State={hasError:boolean;error:Error|null};
export default class ErrorBoundary extends Component<Props,State>{
 state:State={hasError:false,error:null};
 static getDerivedStateFromError(error:Error):State{return {hasError:true,error};}
 componentDidCatch(error:Error,info:ErrorInfo){console.error('ASCII Habitat chat panel error:',error,info.componentStack);}
 render(){if(this.state.hasError)return <div className="chat-error" role="alert"><span className="eyebrow">CHAT PANEL ERROR</span><p>The chat view hit a rendering error.</p><pre>{this.state.error?.message||'Unknown rendering error'}</pre><button onClick={()=>this.setState({hasError:false,error:null})}>Try again</button></div>;return this.props.children;}
}
