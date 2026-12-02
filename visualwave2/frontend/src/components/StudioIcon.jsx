import PropTypes from 'prop-types';
import { BellRing, Cat, FolderOpen, TriangleAlert, UnlockKeyhole } from 'lucide-react';
import { Activity, AlignLeft, ArrowLeftRight, AudioLines, BadgeCheck, Binary, BookOpen, Boxes, Braces, Brain, Camera, ChartNoAxesColumn, CircleDot, Cloud, Code2, Compass, Container, Cpu, Database, Dog, FileCode2, FileText, Filter, GitBranch, Grid2X2, HardDrive, Hash, KeyRound, Layers, LayoutTemplate, Lightbulb, Link, ListOrdered, LockKeyhole, MapPin, MessageCircle, Network, Package, PanelsTopLeft, Route, ScanSearch, Search, Server, Shapes, ShieldCheck, SlidersHorizontal, Sparkles, Stamp, Tags, Terminal, TreePine, Type, Waypoints, Workflow } from 'lucide-react';

const icons = {
    programming:Terminal, 'dsa-visualiser':Workflow, 'leetcode-visualiser':Braces, 'ml-visualiser':Brain, 'nlp-visualiser':MessageCircle, 'concept-visualiser':Lightbulb, 'tech-stacks':Layers, 'architecture-builder':Network,
    badge:BadgeCheck,branch:GitBranch,stamp:Stamp,containers:Boxes,key:KeyRound,package:Package,parcel:Package,lock:LockKeyhole,unlock:UnlockKeyhole,filter:Filter,blueprint:LayoutTemplate,dog:Dog,cat:Cat,speaker:AudioLines,ticket:Tags,word:Type,camera:Camera,bell:BellRing,alert:TriangleAlert,message:FileText,file:FolderOpen,
    python:Terminal,c_lang:FileCode2,cpp:Boxes,java:Cpu,go:Route,rust:ShieldCheck,javascript:Braces,typescript:Type,react:Activity,nodejs:Server,sql:Database,nosql:HardDrive,api:Waypoints,bootstrap:PanelsTopLeft,git:GitBranch,docker_k8s:Container,cloud:Cloud,dsa:Workflow,web:Network,devops:SlidersHorizontal,
    array:Grid2X2,stack:Layers,queue:ListOrdered,linkedlist:Link,tree:GitBranch,bst:TreePine,heap:Layers,hashmap:Hash,graph:Network,dijkstra:Route,dfs:GitBranch,bfs:Waypoints,tower_of_hanoi:Layers,bubble_sort:ArrowLeftRight,quick_sort:Filter,merge_sort:GitBranch,binary_search:ScanSearch,
    linear_regression:Activity,multiple_regression:ChartNoAxesColumn,logistic_regression:Binary,k_means:CircleDot,svm:Filter,pca:Compass,decision_tree:GitBranch,random_forest:TreePine,knn:MapPin,naive_bayes:ChartNoAxesColumn,dbscan:CircleDot,gmm:Shapes,gradient_boosting:Layers,neural_network:Brain,gradient_descent:Route,
    database:Database,server:Server,frontend:PanelsTopLeft,security:ShieldCheck,cache:HardDrive,ml_model:Brain,docker:Container,kubernetes:Network,
    read:FileText,clean:Sparkles,split:Braces,inspect:Search,stem:GitBranch,translate:MessageCircle,result:AlignLeft,lesson:BookOpen,
};
export default function StudioIcon({name,size=22,...props}) {
    const Icon = Object.hasOwn(icons,name) ? icons[name] : Code2;
    return <Icon size={size} strokeWidth={1.8} aria-hidden="true" {...props}/>;
}
StudioIcon.propTypes={name:PropTypes.string,size:PropTypes.number};
