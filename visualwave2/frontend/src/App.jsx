import { Component, lazy, Suspense, useEffect } from 'react';
import PropTypes from 'prop-types';
import { BrowserRouter as Router, Link, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
const LeetCodeVisualiser = lazy(()=>import('./pages/LeetCodeVisualiser'));
const DSAVisualiser = lazy(()=>import('./pages/DSAVisualiser'));
const MLVisualiser = lazy(()=>import('./pages/MLVisualiser'));
const NLPVisualiser = lazy(()=>import('./pages/NLPVisualiser'));
const TechStacksVisualiser = lazy(()=>import('./pages/TechStacksVisualiser'));
const ArchitectureBuilder = lazy(()=>import('./pages/ArchitectureBuilder'));
const ConceptVisualiser = lazy(()=>import('./pages/ConceptVisualiser'));
const ProgrammingLab = lazy(()=>import('./pages/ProgrammingLab'));
const About = lazy(()=>import('./pages/About'));

class StudioBoundary extends Component {
    static propTypes = {children:PropTypes.node};
    state = {failed:false};
    static getDerivedStateFromError() { return {failed:true}; }
    render() { return this.state.failed ? <div role="alert" className="pt-24 px-6">This studio could not load. <a className="underline" href={location.href}>Reload</a> or <Link className="underline" to="/">choose another studio</Link>.</div> : this.props.children; }
}

function Screens() {
    const {pathname} = useLocation();
    useEffect(()=>{ window.scrollTo(0,0); },[pathname]);
    return <><a href="#studio-content" className="sr-only focus:not-sr-only focus:fixed focus:top-1 focus:left-1 focus:z-[60] bg-white p-2">Skip navigation</a><Navbar key={pathname}/><div id="studio-content" tabIndex={-1}>
        <StudioBoundary key={pathname}><Suspense fallback={<p role="status" className="p-6 pt-24">Opening studio…</p>}><Routes>
                <Route path="/programming/:language?/:topicId?" element={<ProgrammingLab/>}/>
                <Route path="/programming/:language/:topicId/model" element={<ConceptVisualiser/>}/>
                <Route path="/about" element={<About/>}/>

                <Route path="/" element={<Home />} />
                <Route path="/leetcode-visualiser" element={<LeetCodeVisualiser />} />
                <Route path="/dsa-visualiser/:topicId?" element={<DSAVisualiser />} />
                <Route path="/ml-visualiser/:modelId?" element={<MLVisualiser />} />
                <Route path="/nlp-visualiser" element={<NLPVisualiser />} />
                <Route path="/tech-stacks/:stackId?" element={<TechStacksVisualiser />} />
                <Route path="/architecture-builder" element={<ArchitectureBuilder />} />
                <Route path="/concept-visualiser/:language?/:topicId?" element={<ConceptVisualiser />} />
                <Route path="*" element={<div className="p-8 pt-24"><h1>Page not found</h1><Link to="/" className="underline">Back to studios</Link></div>}/>
            </Routes></Suspense></StudioBoundary></div></>;
}
const App = () => <Router><Screens/></Router>;

export default App;
