import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './i18n/config';
import { useTranslation } from 'react-i18next';
import HoverSpeak from './HoverSpeak';
import {
  Accessibility,
  Ambulance,
  Bell,
  Bookmark,
  Building2,
  CalendarDays,
  Ear,
  Eye,
  Flag,
  Heart,
  HeartHandshake,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  MapPin,
  Menu,
  MessageCircle,
  Navigation,
  Paperclip,
  Phone,
  Plus,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Star,
  Stethoscope,
  ThumbsUp,
  Trash2,
  UserCog,
  Users,
  ClipboardList,
} from 'lucide-react';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api';

// Données par défaut
// bbox OSM : lng [-7.7, -7.5], lat [33.5, 33.65]
const MAP_BBOX = { lngMin: -7.75, lngMax: -7.50, latMin: 33.48, latMax: 33.65 };
function toMapPos(lat, lng) {
  const left = ((lng - MAP_BBOX.lngMin) / (MAP_BBOX.lngMax - MAP_BBOX.lngMin)) * 100;
  const top  = ((MAP_BBOX.latMax - lat)  / (MAP_BBOX.latMax - MAP_BBOX.latMin))  * 100;
  return { left: `${left.toFixed(2)}%`, top: `${top.toFixed(2)}%` };
}

const TYPE_COLORS = {
  'ASSOCIATION':          '#116a64',
  'REHABILITATION_CENTER':'#0b4c48',
  'PHARMACY':             '#c6512d',
  'DOCTOR':               '#1d6fa4',
  'TRANSPORT':            '#7a3db5',
  'HOSPITAL':             '#b5510d',
  'EMERGENCY':            '#cc1111',
  'EVENT':                '#d4860a',
  'CABINET':              '#1d6fa4',
  'ADMINISTRATIVE_SUPPORT':'#4a7c59',
};

const TYPE_LABELS = {
  'DOCTOR':               { fr:'Médecin',           en:'Doctor',       ar:'طبيب' },
  'ASSOCIATION':          { fr:'Association',        en:'Association',  ar:'جمعية' },
  'EVENT':                { fr:'Événement',          en:'Event',        ar:'حدث' },
  'REHABILITATION_CENTER':{ fr:'Rééducation',        en:'Rehabilitation',ar:'إعادة تأهيل' },
  'CABINET':              { fr:'Cabinet',            en:'Cabinet',      ar:'عيادة' },
  'HOSPITAL':             { fr:'Hôpital',            en:'Hospital',     ar:'مستشفى' },
  'PHARMACY':             { fr:'Pharmacie',          en:'Pharmacy',     ar:'صيدلية' },
  'EMERGENCY':            { fr:'Urgence',            en:'Emergency',    ar:'طوارئ' },
  'TRANSPORT':            { fr:'Transport',          en:'Transport',    ar:'نقل' },
  'ADMINISTRATIVE_SUPPORT':{ fr:'Support administratif', en:'Admin Support', ar:'دعم إداري' },
};

// Données d'initialisation (remplacées par l'API quand le backend est disponible)
const fallbackResources = [
  { id:1,  name:'Association Amal Mobilite',                type:'ASSOCIATION',          description:"Orientation sociale, aide aux dossiers et réseau de transport adapté.",             address:'Maarif, Casablanca',                             phone:'+212 522 00 11 22', email:'contact@handicare.ma', hours:'Lun-Sam, 9:00-18:00', district:'Maarif',            verified:true,  lat:33.5861, lng:-7.6358, averageRating:4.2, rememberCount:38, likeCount:95, memberCount:720 },
  { id:2,  name:'Centre Rééducation Anfa',                  type:'REHABILITATION_CENTER',description:"Kinésithérapie, ergothérapie et accompagnement post-traumatique.",                  address:'Anfa, Casablanca',                               phone:'+212 522 22 33 44', email:'contact@handicare.ma', hours:'Lun-Ven, 8:00-17:00', district:'Casablanca-Centre', verified:true,  lat:33.5943, lng:-7.6531, averageRating:4.5, rememberCount:52, likeCount:130, memberCount:1100 },
  { id:3,  name:'Cabinet Dr El Mansouri',                   type:'DOCTOR',               description:"Médecin généraliste avec communication écrite et accueil des aidants.",             address:'Gauthier, Casablanca',                           phone:'+212 522 44 55 66', email:'contact@handicare.ma', hours:'Lun-Jeu, 9:00-16:00', district:'Casablanca-Centre', verified:true,  lat:33.5902, lng:-7.6264, averageRating:4.1, rememberCount:29, likeCount:67, memberCount:540 },
  { id:4,  name:'Atelier Familles Autisme Casa',            type:'EVENT',                description:"Rencontre mensuelle pour parents, orthophonistes et associations.",                 address:'Hay Hassani, Casablanca',                        phone:'+212 522 66 77 88', email:'contact@handicare.ma', hours:'Mensuel, voir planning', district:'Hay-Hassani',       verified:false, lat:33.5657, lng:-7.6846, averageRating:3.9, rememberCount:15, likeCount:42, memberCount:310 },
  { id:5,  name:'Pharmacie Access Maarif',                  type:'PHARMACY',             description:"Pharmacie avec livraison de proximité et assistance lecture ordonnance.",           address:'Boulevard Zerktouni, Casablanca',                phone:'+212 522 88 99 00', email:'contact@handicare.ma', hours:'Lun-Sam, 8:30-21:00', district:'Maarif',            verified:false, lat:33.5868, lng:-7.6296, averageRating:3.7, rememberCount:21, likeCount:55, memberCount:430 },
  { id:6,  name:'Urgence SAMU Casablanca',                  type:'EMERGENCY',            description:"Contact d'urgence médicale. Ne remplace pas les services d'urgence.",              address:'Casablanca',                                     phone:'141',               email:'contact@handicare.ma', hours:'24h/24',              district:'Casablanca-Centre', verified:true,  lat:33.5731, lng:-7.5898, averageRating:4.0, rememberCount:18, likeCount:76, memberCount:890 },
  { id:7,  name:'Transport Adapté Casa',                    type:'TRANSPORT',            description:"Transport accompagné pour fauteuil roulant et trajets médicaux.",                  address:'Casablanca',                                     phone:'+212 522 12 34 56', email:'contact@handicare.ma', hours:'7j/7, 6:00-22:00',   district:'Casablanca-Centre', verified:true,  lat:33.5798, lng:-7.6168, averageRating:3.6, rememberCount:33, likeCount:88, memberCount:650 },
  { id:8,  name:'CHU Ibn Rochd',                            type:'HOSPITAL',             description:"Centre hospitalier universitaire majeur de Casablanca.",                           address:'Quartier des Hôpitaux, Casablanca',              phone:'Contact à vérifier', email:'contact@handicare.ma', hours:'24h/24',             district:'Casablanca-Centre', verified:true,  lat:33.5796, lng:-7.6224, averageRating:3.8, rememberCount:64, likeCount:150, memberCount:1450 },
  { id:9,  name:'Hôpital 20 Août 1953',                     type:'HOSPITAL',             description:"Établissement rattaché au CHU Ibn Rochd avec services spécialisés.",              address:'Boulevard Ibn Rochd, Casablanca',                phone:'Contact à vérifier', email:'contact@handicare.ma', hours:'24h/24',             district:'Casablanca-Centre', verified:true,  lat:33.5826, lng:-7.6209, averageRating:3.5, rememberCount:27, likeCount:60, memberCount:520 },
  { id:10, name:"Hôpital d'Enfants Abderrahim Harouchi",    type:'HOSPITAL',             description:"Hôpital pédiatrique du réseau CHU Ibn Rochd.",                                    address:'Quartier des Hôpitaux, Casablanca',              phone:'Contact à vérifier', email:'contact@handicare.ma', hours:'24h/24',             district:'Casablanca-Centre', verified:true,  lat:33.5808, lng:-7.6240, averageRating:4.3, rememberCount:41, likeCount:110, memberCount:870 },
  { id:11, name:'CHU International Cheikh Khalifa',         type:'HOSPITAL',             description:"Hôpital universitaire international à Hay Hassani.",                              address:'Boulevard Mohamed Taieb Naciri, Hay Hassani',    phone:'+212 529 00 44 77', email:'contact@handicare.ma', hours:'24h/24',             district:'Hay-Hassani',       verified:true,  lat:33.5553, lng:-7.6654, averageRating:3.8, rememberCount:44, likeCount:120, memberCount:980 },
  { id:12, name:'Hôpital Moulay Youssef',                   type:'HOSPITAL',             description:"Hôpital public régional de Casablanca.",                                          address:'112 Bd Moulay Youssef, Casablanca',             phone:'Contact à vérifier', email:'contact@handicare.ma', hours:'24h/24',             district:'Casablanca-Centre', verified:false, lat:33.5982, lng:-7.6320, averageRating:3.2, rememberCount:16, likeCount:35, memberCount:290 },
  { id:13, name:'Hôpital Privé Ain Sebaa',                    type:'HOSPITAL',             description:"Hôpital privé pluridisciplinaire à Ain Sebaa. Urgences 24h/24.",                 address:'279 Bd Chefchaouni, Ain Sebaa, Casablanca',     phone:'+212 522 68 00 00', email:'contact@handicare.ma', hours:'24h/24',             district:'Ain-Chock',         verified:true,  lat:33.6053, lng:-7.5355, averageRating:4.0, rememberCount:35, likeCount:90, memberCount:760 },
  { id:14, name:'Clinique Badr',                            type:'HOSPITAL',             description:"Clinique connue à Bourgogne, activités médicales et oncologiques.",               address:"35 Rue Imam El Aloussi, Bourgogne, Casablanca", phone:'Contact à vérifier', email:'contact@handicare.ma', hours:'Lun-Sam, 8:00-18:00',district:'Casablanca-Centre', verified:false, lat:33.5985, lng:-7.6437, averageRating:3.4, rememberCount:12, likeCount:28, memberCount:210 },
  { id:15, name:'Cabinet Dr Lahlou Orthopédie',             type:'CABINET',              description:"Cabinet spécialisé en orthopédie et appareillage pour personnes handicapées.",    address:'Bd Zerktouni, Maarif, Casablanca',              phone:'+212 522 23 45 67', email:'contact@handicare.ma', hours:'Lun-Ven, 9:00-17:00',district:'Maarif',            verified:true,  lat:33.5872, lng:-7.6401, averageRating:4.4, rememberCount:31, likeCount:85, memberCount:620 },
  { id:16, name:'ANAPEC Casablanca — Accompagnement Handicap', type:'ADMINISTRATIVE_SUPPORT', description:"Aide à l'emploi et accompagnement administratif pour personnes en situation de handicap.", address:'Bd Mohammed V, Casablanca',           phone:'+212 522 47 23 11', email:'contact@handicare.ma', hours:'Lun-Ven, 8:30-16:30',district:'Casablanca-Centre', verified:true,  lat:33.5924, lng:-7.6155, averageRating:3.9, rememberCount:22, likeCount:58, memberCount:410 },
];

const needs = ['motor', 'visual', 'hearing', 'cognitive'];
const districts = ['Maarif', 'Casablanca-Centre', 'Ain-Chock', 'Hay-Hassani', 'Sidi-Moumen', 'Ben-Msik'];

const communityTags = ['RendezVous', 'Transport', 'FauteuilRoulant', 'Reeducation', 'Accessibilite', 'AideAdministrative', 'Medecin', 'Pharmacie'];

const communityGroups = [
  { id: 'motor', handicapType: 'MOTEUR', name: 'Handicap moteur', description: 'Mobilité réduite, fauteuil roulant, rééducation et accessibilité physique.', members: 128, posts: 34 },
  { id: 'visual', handicapType: 'VISUEL', name: 'Handicap visuel', description: 'Orientation, documents accessibles, accompagnement et ressources visuelles.', members: 84, posts: 21 },
  { id: 'hearing', handicapType: 'AUDITIF', name: 'Handicap auditif', description: 'Communication, services adaptés, interprètes et conseils pratiques.', members: 67, posts: 16 },
  { id: 'cognitive', handicapType: 'COGNITIF', name: 'Handicap cognitif', description: 'Parcours simplifiés, aidants, routines et ressources spécialisées.', members: 73, posts: 18 },
  { id: 'parents', handicapType: 'PARENTS', name: 'Parents aidants', description: 'Questions de familles, accompagnement quotidien et partage entre aidants.', members: 156, posts: 42 },
  { id: 'associations', handicapType: 'ASSOCIATIONS', name: 'Associations', description: 'Annonces, permanences, événements et coordination associative.', members: 49, posts: 15 },
  { id: 'health', handicapType: 'SANTE', name: 'Professionnels de santé', description: 'Conseils professionnels, orientation médicale et bonnes pratiques.', members: 58, posts: 12 },
];

const initialCommunityPosts = [
  {
    id: 1, author: 'Sara B.', avatar: 'SB', group: 'Handicap moteur', groupId: 'motor', handicapType: 'MOTEUR', time: 'Il y a 2 heures',
    content: "Le centre de rééducation Anfa a installé une nouvelle rampe d'accès. L'entrée principale est maintenant accessible aux fauteuils roulants.",
    tags: ['Accessibilite', 'Reeducation', 'FauteuilRoulant'],
    attachments: [{ type: 'image', title: 'Rampe entrée principale', url: '' }, { type: 'document', title: 'Infos accessibilité.pdf' }],
    shares: 3, saved: 12, reactions: { like: 18, useful: 24, thanks: 9, solidarity: 7 },
    comments: [{ id: 1, author: 'Yassine', text: "@Sara merci pour l'info, c'est très utile." }, { id: 2, author: 'Association Amal', text: "Nous pouvons confirmer, l'accès est plus simple maintenant." }],
    similarPeople: [{ name: 'Ahmed', context: 'Fauteuil roulant' }, { name: 'Fatima', context: 'Handicap moteur' }],
  },
  {
    id: 2, author: 'Association Amal Mobilité', avatar: 'AA', group: 'Associations', groupId: 'associations', handicapType: 'ASSOCIATIONS', time: 'Hier',
    content: 'Nous organisons samedi une permanence gratuite pour aider les familles à préparer les dossiers administratifs.',
    tags: ['AideAdministrative', 'Accessibilite'],
    attachments: [{ type: 'document', title: 'Programme permanence.pdf' }],
    shares: 8, saved: 19, reactions: { like: 11, useful: 31, thanks: 13, solidarity: 10 },
    comments: [{ id: 1, author: 'Nadia', text: 'Est-ce que les parents aidants peuvent venir sans rendez-vous ?' }],
    similarPeople: [{ name: 'Nadia', context: 'Parent aidant' }, { name: 'Karim', context: 'Dossier administratif' }],
  },
  {
    id: 3, author: 'Omar K.', avatar: 'OK', group: 'Handicap visuel', groupId: 'visual', handicapType: 'VISUEL', time: 'Cette semaine',
    content: 'La pharmacie Access Maarif propose maintenant une assistance lecture ordonnance. Accueil très patient.',
    tags: ['Pharmacie', 'Accessibilite'], attachments: [],
    shares: 2, saved: 7, reactions: { like: 14, useful: 19, thanks: 6, solidarity: 5 }, comments: [],
    similarPeople: [{ name: 'Imane', context: 'Handicap visuel' }],
  },
  {
    id: 4, author: 'Ahmed L.', avatar: 'AL', group: 'Handicap moteur', groupId: 'motor', handicapType: 'MOTEUR', time: 'Il y a 4 heures',
    content: "Je suis en fauteuil roulant et j'ai des difficultés pour obtenir un rendez-vous rapide dans un centre de rééducation à Casablanca. Avez-vous des recommandations ?",
    tags: ['RendezVous', 'Reeducation', 'FauteuilRoulant'], attachments: [],
    shares: 5, saved: 22, reactions: { like: 26, useful: 33, thanks: 12, solidarity: 18 },
    comments: [{ id: 1, author: 'Sara B.', text: 'Centre Anfa répond vite si vous appelez le matin.' }, { id: 2, author: 'Youssef', text: "J'ai eu un rendez-vous en 5 jours chez Cabinet Dr Lahlou." }],
    similarPeople: [{ name: 'Fatima', context: 'Rééducation' }, { name: 'Youssef', context: 'Mobilité réduite' }],
  },
  {
    id: 5, author: 'Hajar T.', avatar: 'HT', group: 'Handicap auditif', groupId: 'hearing', handicapType: 'AUDITIF', time: 'Hier',
    content: "Connaissez-vous des médecins à Casablanca qui acceptent l'échange par écrit pendant la consultation ?",
    tags: ['Medecin', 'Accessibilite', 'RendezVous'], attachments: [],
    shares: 1, saved: 5, reactions: { like: 9, useful: 15, thanks: 4, solidarity: 6 },
    comments: [{ id: 1, author: 'Nour', text: 'Cabinet Dr El Mansouri accepte les notes écrites.' }],
    similarPeople: [{ name: 'Nour', context: 'Handicap auditif' }],
  },
];

const communityFaqs = [
  { id: 1, title: 'Centres de rééducation recommandés', groupId: 'motor', handicapType: 'MOTEUR', tags: ['Reeducation', 'RendezVous'], answers: 24, reactions: 58, usefulness: 96 },
  { id: 2, title: 'Pharmacies accessibles', groupId: 'visual', handicapType: 'VISUEL', tags: ['Pharmacie', 'Accessibilite'], answers: 16, reactions: 43, usefulness: 89 },
  { id: 3, title: 'Transport adapté', groupId: 'motor', handicapType: 'MOTEUR', tags: ['Transport', 'FauteuilRoulant'], answers: 31, reactions: 64, usefulness: 98 },
  { id: 4, title: 'Aides administratives', groupId: 'parents', handicapType: 'PARENTS', tags: ['AideAdministrative'], answers: 19, reactions: 51, usefulness: 91 },
  { id: 5, title: 'Médecins habitués à communiquer par écrit', groupId: 'hearing', handicapType: 'AUDITIF', tags: ['Medecin', 'Accessibilite'], answers: 12, reactions: 32, usefulness: 84 },
];

function CommunityPage({ posts, setPosts, authToken }) {
  const [postDraft, setPostDraft] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState(communityGroups[0].id);
  const [activeTab, setActiveTab] = useState('wall');
  const [myReactions, setMyReactions] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('all');
  const [postTags, setPostTags] = useState(['RendezVous']);
  const [attachmentDraft, setAttachmentDraft] = useState('');
  const [commentDrafts, setCommentDrafts] = useState({});
  const activeGroup = communityGroups.find(group => group.id === selectedGroupId) ?? communityGroups[0];

  const groupPosts = useMemo(() => posts.filter(post => post.handicapType === activeGroup.handicapType), [posts, activeGroup.handicapType]);

  const visiblePosts = useMemo(() => {
    const normalizedQuery = searchTerm.trim().toLowerCase();
    return groupPosts.filter(post => {
      const matchesTag = selectedTag === 'all' || post.tags?.includes(selectedTag);
      if (!matchesTag) return false;
      if (!normalizedQuery) return true;
      const searchable = [post.author, post.group, post.content, ...(post.tags ?? []), ...(post.comments ?? []).map(c => `${c.author} ${c.text}`)].join(' ').toLowerCase();
      return searchable.includes(normalizedQuery);
    });
  }, [groupPosts, searchTerm, selectedTag]);

  const popularQuestions = useMemo(() => (
    communityFaqs
      .filter(q => q.handicapType === activeGroup.handicapType)
      .filter(q => selectedTag === 'all' || q.tags.includes(selectedTag))
      .sort((a, b) => (b.answers * 2 + b.reactions + b.usefulness) - (a.answers * 2 + a.reactions + a.usefulness))
  ), [activeGroup.handicapType, selectedTag]);

  const groupTags = useMemo(() => {
    const tags = new Set(communityTags);
    groupPosts.forEach(post => post.tags?.forEach(tag => tags.add(tag)));
    return [...tags];
  }, [groupPosts]);

  const togglePostTag = (tag) => setPostTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  const selectGroup = (groupId) => { setSelectedGroupId(groupId); setSelectedTag('all'); setSearchTerm(''); };

  const publishPost = (event) => {
    event.preventDefault();
    const content = postDraft.trim();
    if (!content) return;
    setPosts(prev => [{
      id: Date.now(), author: 'Vous', avatar: 'VO', group: activeGroup.name, groupId: activeGroup.id,
      handicapType: activeGroup.handicapType, time: 'À l\'instant', content,
      tags: postTags.length ? postTags : ['Accessibilite'], shares: 0, saved: 0,
      reactions: { like: 0, useful: 0, thanks: 0, solidarity: 0 }, comments: [], similarPeople: [],
    }, ...prev]);
    setPostDraft(''); setAttachmentDraft('');
  };

  const reactToPost = (postId, reaction) => {
    const key = `${postId}_${reaction}`;
    const alreadyReacted = myReactions[key];
    setMyReactions(prev => ({ ...prev, [key]: !alreadyReacted }));
    setPosts(prev => prev.map(post => post.id === postId
      ? { ...post, reactions: { ...post.reactions, [reaction]: post.reactions[reaction] + (alreadyReacted ? -1 : 1) } }
      : post
    ));
  };

  const addComment = (postId) => {
    const text = (commentDrafts[postId] ?? '').trim();
    if (!text) return;
    setPosts(prev => prev.map(post => post.id === postId
      ? { ...post, comments: [...(post.comments || []), { id: Date.now(), author: 'Vous', text }] }
      : post
    ));
    setCommentDrafts(prev => ({ ...prev, [postId]: '' }));
  };

  const sharePost = (postId) => setPosts(prev => prev.map(p => p.id === postId ? { ...p, shares: (p.shares ?? 0) + 1 } : p));
  const savePost = (postId) => setPosts(prev => prev.map(p => p.id === postId ? { ...p, saved: (p.saved ?? 0) + 1 } : p));

  return (
    <section className="community-section">
      <div className="community-hero">
        <div>
          <p className="eyebrow" style={{color:'rgba(255,255,255,0.7)'}}>Communauté HandiCare</p>
          <h1>{activeGroup.name}</h1>
          <p>{activeGroup.description}</p>
        </div>
      </div>

      <div className="community-layout">
        <aside className="community-sidebar">
          <h2>Communautés</h2>
          {communityGroups.map(group => {
            const isActive = activeGroup.id === group.id;
            const livePosts = posts.filter(p => p.handicapType === group.handicapType).length;
            return (
              <div key={group.id} className={isActive ? 'group-row active-group' : 'group-row'}>
                <button type="button" className="group-selector" onClick={() => selectGroup(group.id)}>
                  <strong>{group.name}</strong>
                  <span>{group.members} membres · {livePosts} publications</span>
                </button>
              </div>
            );
          })}
        </aside>

        <div className="community-feed">
          <div className="community-toolbar">
            <label className="community-search">
              <Search size={18} />
              <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Rechercher dans la communauté" />
            </label>
            <div className="community-tabs" role="tablist">
              <button type="button" className={activeTab === 'wall' ? 'active-tab' : ''} onClick={() => setActiveTab('wall')}>Mur</button>
              <button type="button" className={activeTab === 'questions' ? 'active-tab' : ''} onClick={() => setActiveTab('questions')}>Questions populaires</button>
            </div>
          </div>

          <div className="tag-filter-row">
            <button type="button" className={selectedTag === 'all' ? 'active-tag' : ''} onClick={() => setSelectedTag('all')}>Tous</button>
            {groupTags.map(tag => (
              <button key={tag} type="button" className={selectedTag === tag ? 'active-tag' : ''} onClick={() => setSelectedTag(tag)}>#{tag}</button>
            ))}
          </div>

          <form className="composer" onSubmit={publishPost}>
            <div className="composer-top">
              <div className="composer-avatar">VO</div>
              <div>
                <strong>Publier dans {activeGroup.name}</strong>
                <span>Visible uniquement par les membres du groupe</span>
              </div>
            </div>
            <textarea value={postDraft} onChange={e => setPostDraft(e.target.value)} placeholder="Posez une question, partagez une expérience, recommandez une ressource..." />
            <div className="composer-tags">
              {communityTags.map(tag => (
                <button key={tag} type="button" className={postTags.includes(tag) ? 'selected' : ''} onClick={() => togglePostTag(tag)}>#{tag}</button>
              ))}
            </div>
            <label className="attachment-input">
              <Paperclip size={17} />
              <input value={attachmentDraft} onChange={e => setAttachmentDraft(e.target.value)} placeholder="Ajouter photos, documents (séparés par des virgules)" />
            </label>
            <button type="submit" className="primary-action"><Send size={16} /> Publier</button>
          </form>

          {activeTab === 'questions' ? (
            <div className="popular-questions">
              {popularQuestions.length ? popularQuestions.map(q => (
                <article key={q.id} className="question-card">
                  <div><strong>{q.title}</strong><span>{q.answers} réponses · {q.reactions} réactions · utilité {q.usefulness}%</span></div>
                  <div className="post-tags">{q.tags.map(tag => <button key={tag} type="button" onClick={() => setSelectedTag(tag)}>#{tag}</button>)}</div>
                </article>
              )) : <p className="empty-community">Aucune question populaire pour ce filtre.</p>}
            </div>
          ) : visiblePosts.length ? visiblePosts.map(post => (
            <article key={post.id} className="community-post">
              <div className="post-header">
                <div className="post-author-block">
                  <div className="post-avatar">{post.avatar ?? post.author.slice(0, 2).toUpperCase()}</div>
                  <div><strong>{post.author}</strong><span>{post.group} · {post.time}</span></div>
                </div>
                <button type="button" className="ghost-icon"><Flag size={16} /> Signaler</button>
              </div>
              <p className="post-content">{post.content}</p>
              <div className="post-tags">{post.tags?.map(tag => <button key={tag} type="button" onClick={() => setSelectedTag(tag)}>#{tag}</button>)}</div>
              {!!post.attachments?.length && (
                <div className="post-gallery">
                  {post.attachments.map((att, i) => (
                    <div key={i} className={att.type === 'image' ? 'gallery-item image-item' : 'gallery-item document-item'}>
                      {att.type === 'image' && att.url ? <img src={att.url} alt={att.title} /> : <ImageIcon size={22} />}
                      <span>{att.title}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="post-stats">
                <span>{post.reactions.like} J'aime</span>
                <span>{post.reactions.useful} Utile</span>
                <span>{post.reactions.thanks} Merci</span>
                <span>{post.reactions.solidarity} Solidaire</span>
                <span>{post.comments.length} commentaires</span>
                <span>{post.shares ?? 0} partages</span>
              </div>
              <div className="reaction-row">
                <button type="button" className={myReactions[`${post.id}_like`] ? 'reacted' : ''} onClick={() => reactToPost(post.id, 'like')}><ThumbsUp size={15} /> J'aime</button>
                <button type="button" className={myReactions[`${post.id}_useful`] ? 'reacted' : ''} onClick={() => reactToPost(post.id, 'useful')}><HeartHandshake size={15} /> Utile</button>
                <button type="button" className={myReactions[`${post.id}_thanks`] ? 'reacted' : ''} onClick={() => reactToPost(post.id, 'thanks')}>Merci</button>
                <button type="button" className={myReactions[`${post.id}_solidarity`] ? 'reacted' : ''} onClick={() => reactToPost(post.id, 'solidarity')}>Solidaire</button>
                <button type="button" onClick={() => sharePost(post.id)}><Share2 size={15} /> Partager</button>
                <button type="button" onClick={() => savePost(post.id)}><Bookmark size={15} /> Enregistrer</button>
              </div>
              {!!post.similarPeople?.length && (
                <div className="similar-people">
                  <strong>Personnes ayant rencontré un problème similaire</strong>
                  <div>{post.similarPeople.map(p => <span key={p.name}><b>{p.name}</b>{p.context}</span>)}</div>
                </div>
              )}
              <div className="comments-thread">
                {post.comments.map(c => (
                  <div key={c.id} className="comment-bubble"><strong>{c.author}</strong><span>{c.text}</span></div>
                ))}
                <div className="comment-input">
                  <input value={commentDrafts[post.id] ?? ''} onChange={e => setCommentDrafts(prev => ({...prev, [post.id]: e.target.value}))} placeholder="Ajouter un commentaire..." />
                  <button type="button" onClick={() => addComment(post.id)}>Commenter</button>
                </div>
              </div>
            </article>
          )) : <p className="empty-community">Aucune publication ne correspond à la recherche.</p>}
        </div>

        <aside className="moderation-panel">
          <h2>{activeGroup.name}</h2>
          <p>{groupPosts.length} publications dans ce groupe.</p>
          <div className="community-side-stat"><strong>{visiblePosts.length}</strong><span>résultats affichés</span></div>
          <div className="community-side-stat"><strong>{popularQuestions.length}</strong><span>questions populaires</span></div>
        </aside>
      </div>
    </section>
  );
}

function ChatPage({ authToken }) {
  const [contacts, setContacts] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageDraft, setMessageDraft] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewChat, setShowNewChat] = useState(true);
  const [contactFilter, setContactFilter] = useState('ALL');
  const [chatStep, setChatStep] = useState('select'); // 'select' | 'topic' | 'conversation'
  const [chatError, setChatError] = useState('');

  const authHeaders = authToken ? { Authorization: `Bearer ${authToken}` } : {};

  const labelForType = (type) => {
    if (type === 'ASSOCIATION') return 'Association';
    if (type === 'USER') return 'Utilisateur';
    return 'Contact';
  };

  const loadContacts = async () => {
    const res = await fetch(`${API_URL}/chat/contacts`, { headers: authHeaders });
    if (!res.ok) throw new Error('contacts');
    const data = await res.json();
    setContacts(Array.isArray(data) ? data : []);
  };

  const loadConversations = async () => {
    const res = await fetch(`${API_URL}/chat/conversations`, { headers: authHeaders });
    if (!res.ok) throw new Error('conversations');
    const data = await res.json();
    setConversations(Array.isArray(data) ? data : []);
  };

  const loadMessages = async (conversation) => {
    const params = new URLSearchParams({
      partnerId: String(conversation.partnerId),
      partnerType: conversation.partnerType
    });
    const res = await fetch(`${API_URL}/chat/messages?${params.toString()}`, { headers: authHeaders });
    if (!res.ok) throw new Error('messages');
    const data = await res.json();
    setMessages(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    if (!authToken) return;
    Promise.all([loadContacts(), loadConversations()])
      .then(() => setChatError(''))
      .catch(() => setChatError("La messagerie n'est pas disponible pour le moment."));
  }, [authToken]);

  useEffect(() => {
    if (!authToken) return;
    const intervalId = setInterval(() => {
      loadConversations().catch(() => {});
      if (activeConv && chatStep === 'conversation') {
        loadMessages(activeConv).catch(() => {});
      }
    }, 5000);
    return () => clearInterval(intervalId);
  }, [authToken, activeConv, chatStep]);

  const openConversation = async (conversation) => {
    setActiveConv(conversation);
    setSearchTerm('');
    setShowNewChat(false);
    setChatStep('conversation');
    setChatError('');
    try {
      await loadMessages(conversation);
      await loadConversations();
    } catch {
      setChatError("Impossible de charger cette conversation.");
    }
  };

  const sendMessage = async (event) => {
    event.preventDefault();
    const text = messageDraft.trim();
    if (!text || !activeConv) return;
    try {
      const res = await fetch(`${API_URL}/chat/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          recipientId: activeConv.partnerId,
          recipientType: activeConv.partnerType,
          content: text
        })
      });
      if (!res.ok) throw new Error('send');
      const saved = await res.json();
      setMessages(prev => [...prev, saved]);
      setMessageDraft('');
      setChatError('');
      await loadConversations();
    } catch {
      setChatError("Le message n'a pas pu être envoyé.");
    }
  };

  const startChat = (contact) => {
    setActiveConv({ partnerId: contact.id, partnerType: contact.type, partnerName: contact.name });
    setMessages([]);
    setSearchTerm('');
    setShowNewChat(false);
    setChatStep('topic');
    setChatError('');
  };

  const selectTopic = async (topic) => {
    if (!activeConv) return;
    try {
      const res = await fetch(`${API_URL}/chat/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          recipientId: activeConv.partnerId,
          recipientType: activeConv.partnerType,
          content: `Bonjour, je vous contacte pour : ${topic}.`
        })
      });
      if (!res.ok) throw new Error('topic');
      const saved = await res.json();
      setMessages([saved]);
      setChatStep('conversation');
      setChatError('');
      await Promise.all([loadContacts(), loadConversations()]);
    } catch {
      setChatError("Impossible de démarrer cette conversation.");
    }
  };

  const filteredConversations = conversations.filter(c =>
    c.partnerName?.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (contactFilter === 'ALL' || c.partnerType === contactFilter)
  );

  const filteredContacts = contacts.filter(c =>
    c.name?.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (contactFilter === 'ALL' || c.type === contactFilter)
  );
  const showContactPicker = showNewChat || !activeConv || searchTerm.trim().length > 0;

  if (!authToken) {
    return (
      <section className="chat-section">
        <div className="section-heading">
          <p className="eyebrow">Messagerie</p>
          <h1>Chat privé et associations</h1>
        </div>
        <p className="login-review-note">Connectez-vous pour accéder à la messagerie.</p>
      </section>
    );
  }

  return (
    <section className="chat-section">
      <div className="section-heading">
        <p className="eyebrow">Messagerie</p>
        <h1>Chat privé et associations</h1>
      </div>
      <div className="chat-filters">
        <button className={contactFilter === 'ALL' ? 'active-filter' : ''} onClick={() => setContactFilter('ALL')}>Tous</button>
        <button className={contactFilter === 'ASSOCIATION' ? 'active-filter' : ''} onClick={() => setContactFilter('ASSOCIATION')}>Associations</button>
        <button className={contactFilter === 'USER' ? 'active-filter' : ''} onClick={() => setContactFilter('USER')}>Utilisateurs</button>
        <button className={contactFilter === 'PHARMACY' ? 'active-filter' : ''} onClick={() => setContactFilter('PHARMACY')}>Pharmacies</button>
        <button className={contactFilter === 'DOCTOR' ? 'active-filter' : ''} onClick={() => setContactFilter('DOCTOR')}>Médecins</button>
        <button className={contactFilter === 'HOSPITAL' ? 'active-filter' : ''} onClick={() => setContactFilter('HOSPITAL')}>Hôpitaux</button>
        <button className={contactFilter === 'TRANSPORT' ? 'active-filter' : ''} onClick={() => setContactFilter('TRANSPORT')}>Transport</button>
        <button className={contactFilter === 'REHABILITATION_CENTER' ? 'active-filter' : ''} onClick={() => setContactFilter('REHABILITATION_CENTER')}>Centres</button>
      </div>
      {chatError && <p className="form-error">{chatError}</p>}
      <div className="chat-shell">
        <aside className="conversation-list">
          <div className="chat-search">
            <input
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              onFocus={() => setShowNewChat(true)}
              placeholder="Rechercher une conversation ou un contact..."
            />
            <button type="button" className="new-chat-btn" onClick={() => setShowNewChat(!showNewChat)} title="Nouvelle conversation">+</button>
          </div>
          {showContactPicker && (
            <div className="contacts-list">
              <small className="contacts-label">Contacts disponibles</small>
              {filteredContacts.map(contact => (
                <button key={`${contact.type}_${contact.id}`} type="button" onClick={() => startChat(contact)}>
                  <strong>{contact.name}</strong>
                  <span>{contact.type === 'ASSOCIATION' ? 'Association' : contact.type === 'PHARMACY' ? 'Pharmacie' : contact.type === 'HOSPITAL' ? 'Hôpital' : contact.type === 'DOCTOR' ? 'Médecin' : contact.type === 'TRANSPORT' ? 'Transport' : contact.type === 'REHABILITATION_CENTER' ? 'Centre' : 'Utilisateur'}</span>
                </button>
              ))}
              {filteredContacts.length === 0 && <small>Aucun contact trouvé</small>}
            </div>
          )}
          {filteredConversations.map(conv => (
            <button
              key={`${conv.partnerType}_${conv.partnerId}`}
              type="button"
              className={activeConv?.partnerId === conv.partnerId && activeConv?.partnerType === conv.partnerType ? 'active-conversation' : ''}
              onClick={() => openConversation({ partnerId: conv.partnerId, partnerType: conv.partnerType, partnerName: conv.partnerName })}
            >
              <strong>{conv.partnerName}</strong>
              <span>{labelForType(conv.partnerType)}</span>
              <small>{conv.lastMessage}</small>
              {conv.unread > 0 && <b>{conv.unread}</b>}
            </button>
          ))}
          {!showNewChat && filteredConversations.length === 0 && <p className="empty-community">Aucune conversation</p>}
        </aside>
        <div className="chat-window">
          {chatStep === 'conversation' && activeConv ? (
            <>
              <div className="chat-window-header">
                <MessageCircle size={20} />
                <div>
                  <strong>{activeConv.partnerName}</strong>
                  <span>{activeConv.partnerType === 'ASSOCIATION' ? 'Association' : activeConv.partnerType === 'PHARMACY' ? 'Pharmacie' : activeConv.partnerType === 'HOSPITAL' ? 'Hôpital' : activeConv.partnerType === 'DOCTOR' ? 'Médecin' : 'Contact'}</span>
                </div>
              </div>
              <div className="message-list">
                {messages.map(msg => (
                  <p key={msg.id} className={msg.mine ? 'message mine' : 'message theirs'}>{msg.content}</p>
                ))}
              </div>
              <form className="message-form" onSubmit={sendMessage}>
                <input type="text" value={messageDraft} onChange={e => setMessageDraft(e.target.value)} placeholder="Écrire un message..." autoFocus />
                <button type="submit" className="primary-action"><Send size={16} /> Envoyer</button>
              </form>
            </>
          ) : chatStep === 'topic' && activeConv ? (
            <div className="chat-topic-step">
              <div className="chat-window-header">
                <MessageCircle size={20} />
                <div>
                  <strong>{activeConv.partnerName}</strong>
                  <span>Choisissez le sujet de votre message</span>
                </div>
              </div>
              <div className="chat-topic-choices">
                <button type="button" className="chat-topic-card" onClick={() => selectTopic('Demande d\'information')}>
                  <span className="chat-topic-icon">ℹ️</span>
                  <strong>Demande d'information</strong>
                  <span>Horaires, services disponibles, accessibilité...</span>
                </button>
                <button type="button" className="chat-topic-card" onClick={() => selectTopic('Prise de rendez-vous')}>
                  <span className="chat-topic-icon">📅</span>
                  <strong>Prise de rendez-vous</strong>
                  <span>Réserver une consultation ou une visite</span>
                </button>
                <button type="button" className="chat-topic-card" onClick={() => selectTopic('Signalement / Réclamation')}>
                  <span className="chat-topic-icon">⚠️</span>
                  <strong>Signalement</strong>
                  <span>Signaler un problème d'accessibilité ou une réclamation</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="chat-placeholder">
              <MessageCircle size={48} />
              <p>Sélectionnez un contact pour démarrer une conversation</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function LeafletMap({ resources, selectedType, selectedDistrict, query, language }) {
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const markersLayer = useRef(null);

  useEffect(() => {
    if (!window.L || !mapRef.current) return;
    if (!leafletMap.current) {
      leafletMap.current = window.L.map(mapRef.current, { zoomControl: true }).setView([33.573, -7.589], 12);
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(leafletMap.current);
      markersLayer.current = window.L.layerGroup().addTo(leafletMap.current);
    }
  }, []);

  useEffect(() => {
    if (!window.L || !leafletMap.current || !markersLayer.current) return;
    markersLayer.current.clearLayers();
    const filtered = resources
      .filter(r => selectedType === 'ALL' || r.type === selectedType)
      .filter(r => selectedDistrict === 'all' || r.district === selectedDistrict || (r.address ?? '').toLowerCase().includes(selectedDistrict.toLowerCase().replace('-', ' ')))
      .filter(r => !query || r.name.toLowerCase().includes(query.toLowerCase()) || (r.description ?? '').toLowerCase().includes(query.toLowerCase()))
      .filter(r => (r.lat || r.latitude) && (r.lng || r.longitude));

    filtered.forEach(r => {
      const lat = r.lat ?? r.latitude;
      const lng = r.lng ?? r.longitude;
      const color = TYPE_COLORS[r.type] ?? '#116a64';
      const label = (TYPE_LABELS[r.type])?.[language] ?? r.type;
      const icon = window.L.divIcon({
        className: '',
        html: `<div style="background:${color};width:32px;height:32px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;">
          <svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><path d='M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z'/><circle cx='12' cy='10' r='3'/></svg>
        </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });
      const marker = window.L.marker([lat, lng], { icon });
      marker.bindPopup(`<strong>${r.name}</strong><br/><span style="color:#666;font-size:0.85rem">${label}</span><br/><span style="font-size:0.82rem">${r.address ?? ''}</span>`);
      markersLayer.current.addLayer(marker);
    });
  }, [resources, selectedType, selectedDistrict, query, language]);

  return <div ref={mapRef} style={{width:'100%', height:'520px', borderRadius:'8px', overflow:'hidden', border:'1px solid #ddd'}} />;
}

function AdminDashboard({ authToken, t, language }) {
  const [tab, setTab] = useState('pending');
  const [pending, setPending] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [resources, setAdminResources] = useState([]);
  const [newAdmin, setNewAdmin] = useState({ fullName: '', email: '', role: 'Administrateur', password: '' });
  const [adminError, setAdminError] = useState('');
  const [adminSuccess, setAdminSuccess] = useState('');
  const [loadingPending, setLoadingPending] = useState(false);
  const emptyResource = { name:'', type:'ASSOCIATION', disabilityKeys:'motor', description:'', address:'', latitude:'', longitude:'', phone:'', email:'', openingHours:'', accessibilityScore:'80', accessibilityFeatures:'', verified:false, services:'', languages:'Arabe, Francais' };
  const [newResource, setNewResource] = useState(emptyResource);
  const [addResError, setAddResError] = useState('');
  const [addResSuccess, setAddResSuccess] = useState('');
  const [addResLoading, setAddResLoading] = useState(false);

  const headers = { 'Content-Type': 'application/json', ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {}) };

  const fetchPending = async () => {
    setLoadingPending(true);
    try {
      const res = await fetch(`${API_URL}/associations/pending`, { headers });
      if (res.ok) setPending(await res.json());
    } finally { setLoadingPending(false); }
  };

  const fetchAdmins = async () => {
    try {
      const res = await fetch(`${API_URL}/admins`, { headers });
      if (res.ok) setAdmins(await res.json());
    } catch {}
  };

  const fetchResources = async () => {
    try {
      const res = await fetch(`${API_URL}/resources`, { headers });
      if (res.ok) setAdminResources(await res.json());
      else setAdminResources(fallbackResources);
    } catch { setAdminResources(fallbackResources); }
  };

  useEffect(() => { fetchPending(); fetchAdmins(); fetchResources(); }, []);

  const approveAssoc = async (id) => {
    try {
      const res = await fetch(`${API_URL}/associations/${id}/verify`, { method: 'PATCH', headers });
      if (res.ok) { setPending(p => p.filter(a => a.id !== id)); setAdminSuccess(t('admin.approveAssociation') + ' ✓'); }
    } catch { setAdminError(t('errors.serverError')); }
  };

  const rejectAssoc = async (id) => {
    try {
      const res = await fetch(`${API_URL}/associations/${id}/reject`, { method: 'PATCH', headers });
      if (res.ok) { setPending(p => p.filter(a => a.id !== id)); setAdminSuccess(t('admin.rejectAssociation') + ' ✓'); }
    } catch { setAdminError(t('errors.serverError')); }
  };

  const addAdmin = async (e) => {
    e.preventDefault();
    setAdminError(''); setAdminSuccess('');
    try {
      const res = await fetch(`${API_URL}/admins`, {
        method: 'POST', headers,
        body: JSON.stringify({ fullName: newAdmin.fullName, email: newAdmin.email, role: newAdmin.role, passwordHash: newAdmin.password })
      });
      if (res.ok) {
        const created = await res.json();
        setAdmins(a => [...a, created]);
        setNewAdmin({ fullName: '', email: '', role: 'Administrateur', password: '' });
        setAdminSuccess(t('admin.addAdmin') + ' ✓');
      } else { setAdminError(t('errors.emailAlreadyExists')); }
    } catch { setAdminError(t('errors.serverError')); }
  };

  const deleteAdmin = async (id) => {
    try {
      const res = await fetch(`${API_URL}/admins/${id}`, { method: 'DELETE', headers });
      if (res.ok) setAdmins(a => a.filter(x => x.id !== id));
    } catch {}
  };

  const deleteResource = async (id) => {
    try {
      const res = await fetch(`${API_URL}/resources/${id}`, { method: 'DELETE', headers });
      if (res.ok) setAdminResources(r => r.filter(x => x.id !== id));
    } catch {}
  };

  const addResource = async (e) => {
    e.preventDefault();
    setAddResError(''); setAddResSuccess('');
    setAddResLoading(true);
    try {
      const payload = {
        ...newResource,
        latitude:  newResource.latitude  ? parseFloat(newResource.latitude)  : null,
        longitude: newResource.longitude ? parseFloat(newResource.longitude) : null,
        accessibilityScore: newResource.accessibilityScore ? parseInt(newResource.accessibilityScore) : 70,
        verified: newResource.verified,
        lastUpdated: new Date().toISOString().slice(0,10),
      };
      const res = await fetch(`${API_URL}/resources`, {
        method: 'POST', headers,
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error();
      const created = await res.json();
      setAdminResources(r => [created, ...r]);
      setNewResource(emptyResource);
      setAddResSuccess('Ressource ajoutée avec succès ✓');
    } catch {
      setAddResError(t('errors.serverError'));
    } finally { setAddResLoading(false); }
  };

  return (
    <section className="admin-section">
      <div className="admin-header">
        <h1>{t('admin.title')}</h1>
        <p className="eyebrow">{t('admin.generalView')}</p>
      </div>

      <div className="admin-stats">
        <div className="stat-card">
          <span className="stat-num">{resources.length}</span>
          <span className="stat-label">{t('admin.totalResources')}</span>
        </div>
        <div className="stat-card accent">
          <span className="stat-num">{pending.length}</span>
          <span className="stat-label">{t('admin.pendingAssociations')}</span>
        </div>
        <div className="stat-card">
          <span className="stat-num">{admins.length}</span>
          <span className="stat-label">{t('admin.totalAdmins')}</span>
        </div>
        <div className="stat-card">
          <span className="stat-num">{resources.filter(r => r.verified).length}</span>
          <span className="stat-label">{t('admin.verifiedResources')}</span>
        </div>
      </div>

      <div className="admin-tabs">
        <button className={tab === 'pending' ? 'active-nav' : ''} onClick={() => setTab('pending')}>
          {t('admin.pending')} {pending.length > 0 && <span className="badge">{pending.length}</span>}
        </button>
        <button className={tab === 'admins' ? 'active-nav' : ''} onClick={() => setTab('admins')}>
          {t('admin.admins')}
        </button>
        <button className={tab === 'resources' ? 'active-nav' : ''} onClick={() => setTab('resources')}>
          {t('admin.resources')}
        </button>
        <button className={tab === 'add-resource' ? 'active-nav' : ''} onClick={() => setTab('add-resource')} style={{color:'var(--accent)', fontWeight:800}}>
          {t('addResource.tabLabel')}
        </button>
      </div>

      {(adminError || adminSuccess) && (
        <div className={adminError ? 'form-error' : 'form-success'} style={{margin:'0 0 1rem', padding:'0.6rem 1rem', borderRadius:'8px', background: adminError ? '#fee' : '#efe', color: adminError ? '#c00' : '#060'}}>
          {adminError || adminSuccess}
          <button style={{float:'right', background:'none', border:'none', cursor:'pointer'}} onClick={() => { setAdminError(''); setAdminSuccess(''); }}>✕</button>
        </div>
      )}

      {tab === 'pending' && (
        <div className="admin-list">
          {loadingPending && <p>{t('common.loading')}</p>}
          {!loadingPending && pending.length === 0 && (
            <div className="empty-state"><p>Aucune association en attente de validation.</p></div>
          )}
          {pending.map(assoc => (
            <div key={assoc.id} className="admin-card">
              <div className="admin-card-header">
                <h3>{assoc.associationName}</h3>
                <span className="status-pill pending">{t('admin.pending')}</span>
              </div>
              {assoc.linkedResourceId && (
                <div className="match-banner">
                  <ShieldCheck size={14} />
                  <span>{t('admin.matchFound')}</span>
                  <span className="match-detail">{t('admin.matchDetail', { id: assoc.linkedResourceId })}</span>
                </div>
              )}
              <dl className="admin-card-details">
                <dt>{t('resources.email')}</dt><dd dir="ltr">{assoc.email}</dd>
                <dt>{t('resources.phone')}</dt><dd dir="ltr">{assoc.phone}</dd>
                <dt>{t('resources.address')}</dt><dd>{assoc.address}</dd>
                {assoc.description && <><dt>{t('resources.description')}</dt><dd>{assoc.description}</dd></>}
                {assoc.contactPerson && <><dt>Contact</dt><dd>{assoc.contactPerson}</dd></>}
                {assoc.disabilityKeys && <><dt>Besoins</dt><dd>{assoc.disabilityKeys}</dd></>}
              </dl>
              <div className="admin-card-actions">
                <button className="primary-action approve-btn" onClick={() => approveAssoc(assoc.id)}>
                  <ShieldCheck size={15} /> {assoc.linkedResourceId ? t('admin.approveAndLink') : t('admin.approveAssociation')}
                </button>
                <button className="danger-btn" onClick={() => rejectAssoc(assoc.id)}>
                  ✕ {t('admin.rejectAssociation')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'admins' && (
        <div className="admin-list">
          <div className="admin-card add-admin-form">
            <h3>{t('admin.addAdmin')}</h3>
            <form onSubmit={addAdmin} className="auth-form inline-form">
              <input type="text" placeholder="Nom complet" value={newAdmin.fullName} onChange={e => setNewAdmin(f => ({...f, fullName: e.target.value}))} required />
              <input type="email" placeholder={t('auth.email')} value={newAdmin.email} onChange={e => setNewAdmin(f => ({...f, email: e.target.value}))} dir="ltr" required />
              <input type="text" placeholder="Rôle" value={newAdmin.role} onChange={e => setNewAdmin(f => ({...f, role: e.target.value}))} />
              <input type="password" placeholder={t('auth.password')} value={newAdmin.password} onChange={e => setNewAdmin(f => ({...f, password: e.target.value}))} required />
              <button type="submit" className="primary-action">{t('admin.addAdmin')}</button>
            </form>
          </div>
          {admins.map(admin => (
            <div key={admin.id} className="admin-card">
              <div className="admin-card-header">
                <div>
                  <h3>{admin.fullName}</h3>
                  <p style={{fontSize:'0.85rem', color:'var(--muted)', marginTop:'2px'}} dir="ltr">{admin.email}</p>
                </div>
                <div style={{display:'flex', alignItems:'center', gap:'0.5rem'}}>
                  <span className={`status-pill ${admin.principal ? 'verified' : 'pending'}`}>{admin.role ?? 'Admin'}</span>
                  {!admin.principal && (
                    <button className="danger-btn small-btn" onClick={() => deleteAdmin(admin.id)} title={t('admin.removeAdmin')}>✕</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'resources' && (
        <div className="admin-list">
          {resources.map(res => (
            <div key={res.id} className="admin-card">
              <div className="admin-card-header">
                <div>
                  <h3>{res.name}</h3>
                  <p style={{fontSize:'0.85rem', color:'var(--muted)', marginTop:'2px'}}>{res.address}</p>
                </div>
                <div style={{display:'flex', alignItems:'center', gap:'0.5rem'}}>
                  <span className="type-pill" style={{background: TYPE_COLORS[res.type] ?? '#116a64', fontSize:'0.75rem'}}>
                    {(TYPE_LABELS[res.type])?.[language] ?? res.type}
                  </span>
                  {res.verified && <span className="status-pill verified"><ShieldCheck size={11} /></span>}
                  <button className="danger-btn small-btn" onClick={() => deleteResource(res.id)} title={t('admin.deleteResource')}>✕</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'add-resource' && (
        <div className="association-signup" style={{padding:'0', background:'none'}}>
          {addResSuccess && (
            <div className="form-success" style={{marginBottom:'1.25rem'}}>
              <h3 style={{margin:'0 0 0.3rem'}}>✓ {t('addResource.successTitle')}</h3>
              <p style={{margin:0}}>{t('addResource.successMsg')}</p>
              <button className="primary-action" style={{marginTop:'0.75rem'}} onClick={() => setAddResSuccess('')}>{t('addResource.addAnother')}</button>
            </div>
          )}
          {!addResSuccess && (
            <form className="association-form" onSubmit={addResource}>
              {/* Ligne 1 : Nom + Type */}
              <input required placeholder={t('addResource.resourceName')} value={newResource.name} onChange={e => setNewResource(f => ({...f, name: e.target.value}))} />
              <select value={newResource.type} onChange={e => setNewResource(f => ({...f, type: e.target.value}))} style={{gridColumn:'span 1'}}>
                {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v[language] ?? v['fr']}</option>)}
              </select>
              {/* Ligne 2 : Email + Téléphone + Adresse */}
              <input required type="email" placeholder={t('addResource.email')} dir="ltr" value={newResource.email} onChange={e => setNewResource(f => ({...f, email: e.target.value}))} />
              <input required type="tel" placeholder={t('addResource.phone')} dir="ltr" value={newResource.phone} onChange={e => setNewResource(f => ({...f, phone: e.target.value}))} />
              <input placeholder={t('addResource.address')} value={newResource.address} onChange={e => setNewResource(f => ({...f, address: e.target.value}))} style={{gridColumn:'span 2'}} />
              {/* Ligne 3 : GPS */}
              <div style={{gridColumn:'1 / -1', background:'var(--soft)', borderRadius:'10px', padding:'1rem', border:'1px solid var(--line)'}}>
                <p style={{margin:'0 0 0.5rem', fontWeight:700, fontSize:'0.9rem'}}>
                  📍 {t('addResource.gpsTitle')} —{' '}
                  <a href="https://www.openstreetmap.org/#map=13/33.573/-7.589" target="_blank" rel="noopener noreferrer" style={{color:'var(--primary)'}}>
                    {t('addResource.gpsOsmLink')}
                  </a>
                </p>
                <p style={{margin:'0 0 0.75rem', fontSize:'0.82rem', color:'var(--muted)'}}>
                  Cliquez sur votre emplacement sur la carte, puis copiez les coordonnées depuis l'URL (ex: #map=17/<strong>33.5861</strong>/<strong>-7.6358</strong>)
                </p>
                <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem'}}>
                  <input
                    type="text" inputMode="decimal" placeholder={t('addResource.latitudePlaceholder')} dir="ltr"
                    value={newResource.latitude}
                    onChange={e => setNewResource(f => ({...f, latitude: e.target.value.replace(',','.')}))}
                  />
                  <input
                    type="text" inputMode="decimal" placeholder={t('addResource.longitudePlaceholder')} dir="ltr"
                    value={newResource.longitude}
                    onChange={e => setNewResource(f => ({...f, longitude: e.target.value.replace(',','.')}))}
                  />
                </div>
                {newResource.latitude && newResource.longitude && (
                  <div style={{borderRadius:'6px', overflow:'hidden', height:'200px', marginTop:'0.75rem'}}>
                    <iframe
                      title="Prévisualisation position"
                      style={{width:'100%', height:'100%', border:0}}
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(newResource.longitude)-0.01}%2C${parseFloat(newResource.latitude)-0.007}%2C${parseFloat(newResource.longitude)+0.01}%2C${parseFloat(newResource.latitude)+0.007}&layer=mapnik&marker=${newResource.latitude}%2C${newResource.longitude}`}
                    />
                  </div>
                )}
              </div>
              {/* Ligne 4 : Horaires + Score + Besoins */}
              <input placeholder={t('addResource.openingHours')} value={newResource.openingHours} onChange={e => setNewResource(f => ({...f, openingHours: e.target.value}))} />
              <input type="number" min="0" max="100" placeholder={t('addResource.accessibilityScore')} value={newResource.accessibilityScore} onChange={e => setNewResource(f => ({...f, accessibilityScore: e.target.value}))} />
              <input placeholder={t('addResource.disabilityKeys')} value={newResource.disabilityKeys} onChange={e => setNewResource(f => ({...f, disabilityKeys: e.target.value}))} style={{gridColumn:'span 2'}} />
              {/* Ligne 5 : Accessibilité + Services */}
              <input placeholder={t('addResource.accessibilityFeatures')} value={newResource.accessibilityFeatures} onChange={e => setNewResource(f => ({...f, accessibilityFeatures: e.target.value}))} style={{gridColumn:'span 2'}} />
              <textarea rows={3} placeholder={t('addResource.services')} value={newResource.services} onChange={e => setNewResource(f => ({...f, services: e.target.value}))} style={{gridColumn:'span 2'}} />
              {/* Description */}
              <textarea rows={3} placeholder={t('addResource.description')} value={newResource.description} onChange={e => setNewResource(f => ({...f, description: e.target.value}))} style={{gridColumn:'span 4'}} required />
              {/* Checkbox vérifié */}
              <label style={{gridColumn:'span 4', display:'flex', alignItems:'center', gap:'0.5rem', fontWeight:600, cursor:'pointer'}}>
                <input type="checkbox" checked={newResource.verified} onChange={e => setNewResource(f => ({...f, verified: e.target.checked}))} style={{width:'auto'}} />
                {t('addResource.markVerified')}
              </label>
              {addResError && <p className="form-error" style={{gridColumn:'span 4'}}>{addResError}</p>}
              <button type="submit" className="primary-action" disabled={addResLoading} style={{gridColumn:'span 4', padding:'0.9rem', fontSize:'1rem'}}>
                {addResLoading ? t('common.loading') : t('addResource.submitBtn')}
              </button>
              <p style={{gridColumn:'span 4', fontSize:'0.82rem', color:'var(--muted)', margin:0}}>
                {t('addResource.unverifiedNote')}
              </p>
            </form>
          )}
        </div>
      )}
    </section>
  );
}

function ChangePasswordForm({ authToken, t }) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (form.newPassword !== form.confirmPassword) {
      setError(t('password.mismatch')); return;
    }
    try {
      const res = await fetch(`${API_URL}/auth/change-password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
        body: JSON.stringify({ currentPassword: form.currentPassword, newPassword: form.newPassword })
      });
      if (!res.ok) throw new Error();
      setSuccess(t('password.success'));
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch {
      setError(t('password.error'));
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} style={{marginTop:'1rem'}}>
      <p style={{fontWeight:700, margin:'0 0 0.5rem', display:'flex', alignItems:'center', gap:'0.4rem'}}><Lock size={15}/> {t('password.change')}</p>
      <input type="password" placeholder={t('password.current')} value={form.currentPassword} onChange={e => setForm(f => ({...f, currentPassword: e.target.value}))} required />
      <input type="password" placeholder={t('password.new')} value={form.newPassword} onChange={e => setForm(f => ({...f, newPassword: e.target.value}))} required />
      <input type="password" placeholder={t('password.confirm')} value={form.confirmPassword} onChange={e => setForm(f => ({...f, confirmPassword: e.target.value}))} required />
      {error && <p className="form-error">{error}</p>}
      {success && <p style={{color:'#176038', fontWeight:700}}>{success}</p>}
      <button type="submit" className="primary-action">{t('password.change')}</button>
    </form>
  );
}

function ReviewSection({ resourceId, authToken, t }) {
  const [reviews, setReviews] = useState(null);
  const [form, setForm] = useState({ rating: 5, comment: '' });
  const [showForm, setShowForm] = useState(false);

  const fetchReviews = async () => {
    try {
      const res = await fetch(`${API_URL}/resources/${resourceId}/reviews`);
      if (res.ok) setReviews(await res.json());
    } catch {}
  };

  useEffect(() => { fetchReviews(); }, [resourceId]);

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/resources/${resourceId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` },
        body: JSON.stringify(form)
      });
      if (res.ok) { fetchReviews(); setShowForm(false); setForm({ rating: 5, comment: '' }); }
    } catch {}
  };

  if (!reviews) return null;

  return (
    <div className="review-section">
      <div className="review-header">
        {reviews.averageRating && (
          <span className="average-rating">
            <Star size={14} fill="#f59e0b" stroke="#f59e0b" />
            {reviews.averageRating.toFixed(1)} ({reviews.totalReviews} {t('reviews.totalReviews')})
          </span>
        )}
        {authToken && (
          <button className="review-btn" onClick={() => setShowForm(!showForm)}>
            {t('reviews.addReview')}
          </button>
        )}
      </div>
      {showForm && (
        <form className="review-form" onSubmit={submitReview}>
          <div className="star-input">
            {[1,2,3,4,5].map(n => (
              <button key={n} type="button" onClick={() => setForm(f => ({...f, rating: n}))} className={form.rating >= n ? 'star-active' : ''}>
                <Star size={18} fill={form.rating >= n ? '#f59e0b' : 'none'} stroke="#f59e0b" />
              </button>
            ))}
          </div>
          <textarea placeholder={t('reviews.comment')} value={form.comment} onChange={e => setForm(f => ({...f, comment: e.target.value}))} rows={2} />
          <button type="submit" className="primary-action small-btn">{t('reviews.submit')}</button>
        </form>
      )}
      {reviews.reviews.length > 0 && (
        <div className="reviews-list">
          {reviews.reviews.slice(0, 3).map(r => (
            <div key={r.id} className="review-item">
              <div className="review-item-header">
                <strong>{r.userName}</strong>
                <span className="review-stars">{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</span>
              </div>
              {r.comment && <p>{r.comment}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function LikeButton({ resourceId, authToken, t }) {
  const [status, setStatus] = useState({ totalLikes: 0, likedByCurrentUser: false });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/resources/${resourceId}/likes`, {
      headers: authToken ? { 'Authorization': `Bearer ${authToken}` } : {}
    }).then(r => r.ok ? r.json() : null).then(d => { if (d) setStatus(d); }).catch(() => {});
  }, [resourceId, authToken]);

  const toggle = async () => {
    if (!authToken || loading) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/resources/${resourceId}/likes`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) setStatus(await res.json());
    } catch {}
    setLoading(false);
  };

  return (
    <button className={`like-btn${status.likedByCurrentUser ? ' liked' : ''}`} onClick={toggle} disabled={!authToken || loading}>
      <Heart size={14} fill={status.likedByCurrentUser ? '#e11d48' : 'none'} stroke={status.likedByCurrentUser ? '#e11d48' : 'currentColor'} />
      {status.totalLikes > 0 && <span>{status.totalLikes}</span>}
    </button>
  );
}

function CommunityButton({ resourceId, authToken, t }) {
  const [status, setStatus] = useState({ memberCount: 0, isMember: false });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/resources/${resourceId}/community`, {
      headers: authToken ? { 'Authorization': `Bearer ${authToken}` } : {}
    }).then(r => r.ok ? r.json() : null).then(d => { if (d) setStatus(d); }).catch(() => {});
  }, [resourceId, authToken]);

  const toggle = async () => {
    if (!authToken || loading) return;
    setLoading(true);
    const action = status.isMember ? 'leave' : 'join';
    try {
      const res = await fetch(`${API_URL}/resources/${resourceId}/community/${action}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (res.ok) setStatus(await res.json());
    } catch {}
    setLoading(false);
  };

  return (
    <button className={`community-btn${status.isMember ? ' member' : ''}`} onClick={toggle} disabled={!authToken || loading}>
      <Users size={14} />
      {status.isMember ? t('community.leave') : t('community.join')}
      {status.memberCount > 0 && <span className="member-count">({status.memberCount})</span>}
    </button>
  );
}

function App() {
  const { i18n, t } = useTranslation();
  const [section, setSection] = useState('home');
  const [adminTab, setAdminTab] = useState('overview');
  const [selectedNeed, setSelectedNeed] = useState('motor');
  const [selectedNeeds, setSelectedNeeds] = useState([]);   // checkboxes handicap sur page Ressources
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedDistrict, setSelectedDistrict] = useState('all');

  const toggleNeed = (need) => setSelectedNeeds(prev =>
    prev.includes(need) ? prev.filter(n => n !== need) : [...prev, need]
  );

  const goToResource = (resource) => {
    setSelectedType(resource.type ?? 'ALL');
    setSelectedDistrict('all');
    setQuery(resource.name);
    setSection('map');
  };
  const [resources, setResources] = useState(fallbackResources);
  const [admins, setAdmins] = useState([]);
  const [pendingAssociations, setPendingAssociations] = useState([]);
  const [associationMessage, setAssociationMessage] = useState('');
  const [authMode, setAuthMode] = useState('login');
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('handicare_lang') ?? 'fr';
    i18n.changeLanguage(saved);
    return saved;
  });
  const [authToken, setAuthToken] = useState(() => localStorage.getItem('handicare_auth_token') ?? '');
  const [currentAdmin, setCurrentAdmin] = useState(() => {
    const stored = localStorage.getItem('handicare_auth_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loginError, setLoginError] = useState('');
  const [query, setQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [mapPage, setMapPage] = useState(1);
  const [mapSort, setMapSort] = useState('smart');
  const [resourceSort, setResourceSort] = useState('smart');
  const [communityPage, setCommunityPage] = useState(1);

  const smartSort = (a, b, sortKey) => {
    if (sortKey === 'name') return (a.name ?? '').localeCompare(b.name ?? '');
    if (sortKey === 'rating') return (b.averageRating ?? 0) - (a.averageRating ?? 0);
    if (sortKey === 'reviews') return (b.reviewCount ?? 0) - (a.reviewCount ?? 0);
    if (sortKey === 'favorites') return (b.likeCount ?? 0) - (a.likeCount ?? 0);
    if (sortKey === 'members') return (b.memberCount ?? 0) - (a.memberCount ?? 0);
    // smart: composite score = verified bonus + rating weight + engagement
    const scoreA = (a.verified ? 50 : 0) + (a.averageRating ?? 0) * 10 + (a.reviewCount ?? 0) * 2 + (a.likeCount ?? 0) + (a.memberCount ?? 0) * 3;
    const scoreB = (b.verified ? 50 : 0) + (b.averageRating ?? 0) * 10 + (b.reviewCount ?? 0) * 2 + (b.likeCount ?? 0) + (b.memberCount ?? 0) * 3;
    return scoreB - scoreA;
  };
  const ITEMS_PER_PAGE = 12;
  const [isHighContrast, setIsHighContrast] = useState(false);
  const [isLargeText, setIsLargeText] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '', preferredNeed: 'motor' });
  const [registerError, setRegisterError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [communityPosts, setCommunityPosts] = useState(initialCommunityPosts);

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegisterError('');
    if (registerForm.password !== registerForm.confirmPassword) {
      setRegisterError(t('errors.passwordMismatch')); return;
    }
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: registerForm.fullName, email: registerForm.email, password: registerForm.password, preferredNeed: registerForm.preferredNeed })
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setAuthToken(data.token);
      setCurrentAdmin(data.user ?? data);
      localStorage.setItem('handicare_auth_token', data.token);
      localStorage.setItem('handicare_auth_user', JSON.stringify(data.user ?? data));
      setRegisterSuccess(true);
    } catch {
      setRegisterError(t('errors.emailAlreadyExists'));
    }
  };

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('handicare_lang', language);
    i18n.changeLanguage(language);
  }, [language, i18n]);

  // Reset pagination when filters change
  useEffect(() => { setCurrentPage(1); setMapPage(1); }, [selectedType, selectedDistrict, query, selectedNeeds]);

  // Charger les ressources depuis l'API (remplace fallback si backend disponible)
  useEffect(() => {
    fetch(`${API_URL}/resources`)
      .then(res => res.ok ? res.json() : null)
      .then(data => { if (data && data.length > 0) setResources(data); })
      .catch(() => {});
  }, []);

  const [assocForm, setAssocForm] = useState({
    associationName: '', email: '', passwordHash: '', confirmPassword: '',
    phone: '', address: '', latitude: '', longitude: '',
    disabilityKeys: '', services: '', description: '', contactPerson: ''
  });
  const [assocSuccess, setAssocSuccess] = useState(false);
  const [assocError, setAssocError] = useState('');

  const handleAssocRegister = async (e) => {
    e.preventDefault();
    setAssocError('');
    if (assocForm.passwordHash !== assocForm.confirmPassword) {
      setAssocError(t('errors.passwordMismatch')); return;
    }
    try {
      const { confirmPassword, ...payload } = assocForm;
      const res = await fetch(`${API_URL}/associations/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          latitude: payload.latitude ? parseFloat(payload.latitude) : null,
          longitude: payload.longitude ? parseFloat(payload.longitude) : null,
        })
      });
      if (!res.ok) throw new Error();
      setAssocSuccess(true);
    } catch {
      setAssocError(t('errors.serverError'));
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setAuthToken(data.token);
      setCurrentAdmin(data.user ?? data);
      localStorage.setItem('handicare_auth_token', data.token);
      localStorage.setItem('handicare_auth_user', JSON.stringify(data.user ?? data));
    } catch {
      setLoginError(t('errors.invalidCredentials'));
    }
  };

  const logout = () => {
    setCurrentAdmin(null);
    setAuthToken('');
    setSection('home');
    localStorage.removeItem('handicare_auth_token');
    localStorage.removeItem('handicare_auth_user');
  };

  return (
    <div className={`${isHighContrast ? 'high-contrast' : ''} ${isLargeText ? 'large-text' : ''}`}>
      <header className="site-header">
        <button className="brand brand-button" onClick={() => setSection('home')} aria-label="HandiCare Maroc accueil">
          <img className="brand-logo" src="/assets/logo-handicare.png" alt="" />
          <span>HandiCare Maroc</span>
        </button>
        <nav aria-label="Navigation principale">
          <button className={section === 'home' ? 'active-nav' : ''} onClick={() => setSection('home')}>
            {t('navigation.home')}
          </button>
          <button className={section === 'map' ? 'active-nav' : ''} onClick={() => setSection('map')}>
            {t('navigation.map')}
          </button>
          <button className={section === 'resources' ? 'active-nav' : ''} onClick={() => setSection('resources')}>
            {t('navigation.resources')}
          </button>
          <button className={section === 'community' ? 'active-nav' : ''} onClick={() => setSection('community')}>
            <Users size={16} /> {t('navigation.community') ?? 'Communaute'}
          </button>
          <button className={`nav-chat-btn${section === 'chat' ? ' active-nav' : ''}`} onClick={() => setSection('chat')}>
            <MessageCircle size={16} /> Chat
          </button>
          <button className="icon-button" aria-label="Notifications">
            <Bell size={18} />
          </button>
          {currentAdmin?.accountType === 'ADMIN' && (
            <>
              <span className="nav-divider" />
              <button className={section === 'admin' ? 'active-nav' : ''} onClick={() => setSection('admin')}>
                {t('admin.dashboard')}
              </button>
            </>
          )}
        </nav>
        <select 
          className="language-select" 
          value={language} 
          onChange={(event) => setLanguage(event.target.value)} 
          aria-label="Language"
        >
          <option value="fr">FR</option>
          <option value="en">EN</option>
          <option value="ar">AR</option>
        </select>
      </header>

      <main>
        {section === 'home' && (
          <>
          <section className="hero">
            <div className="hero-copy">
              <p className="eyebrow">HandiCare Maroc</p>
              <h1>{t('home.title')}</h1>
              <p>{t('home.subtitle')}</p>
              <p>{t('home.description')}</p>
              <div className="hero-badges">
                <span className="hero-badge">{t('home.interactiveMap') ?? 'Carte interactive'}</span>
                <span className="hero-badge">{t('home.verifiedResources') ?? 'Ressources vérifiées'}</span>
                <span className="hero-badge">FR / EN / AR</span>
              </div>
              <div className="hero-actions">
                <button className="primary-action" onClick={() => setSection('map')}>
                  <MapPin size={18} />
                  {t('home.exploreMap')}
                </button>
                <button className="secondary-action" onClick={() => setSection('resources')}>
                  <Search size={18} />
                  {t('home.viewResources')}
                </button>
              </div>
            </div>
            <div className="hero-center">
              <div className="hero-stat-badge hero-stat-top">
                <MapPin size={16} className="hero-stat-icon" />
                <strong>+120</strong> ressources
              </div>
              <div className="hero-floating-card">
                <Accessibility size={36} />
                <h3>{t('home.accessibilityDaily') ?? 'Accessibilité au quotidien'}</h3>
                <p>{t('home.accessibilityDailyDesc') ?? 'Des services localisés, filtrés et faciles à contacter.'}</p>
              </div>
              <div className="hero-stat-badge hero-stat-bottom">
                <ShieldCheck size={16} className="hero-stat-icon" />
                <strong>24/7</strong> assistance
              </div>
            </div>
            <div className="home-side-panel">
              {currentAdmin ? (
                <div className="auth-card">
                  <p className="eyebrow">{t('admin.connectedAs')}</p>
                  <h2>{currentAdmin.username ?? currentAdmin.fullName ?? currentAdmin.email}</h2>
                  <p>{currentAdmin.role ?? currentAdmin.accountType}</p>
                  <button className="primary-action" style={{width:'100%'}} onClick={logout}>
                    {t('common.logout')}
                  </button>
                  <ChangePasswordForm authToken={authToken} t={t} />
                </div>
              ) : (
                <div className="auth-card">
                  <p className="eyebrow">HandiCare</p>
                  <h2>{authMode === 'login' ? t('auth.login') : t('auth.register')}</h2>
                  <div className="auth-tabs">
                    <button
                      className={authMode === 'login' ? 'active-nav' : ''}
                      onClick={() => { setAuthMode('login'); setLoginError(''); }}
                    >{t('auth.login')}</button>
                    <button
                      className={authMode === 'register' ? 'active-nav' : ''}
                      onClick={() => { setAuthMode('register'); setLoginError(''); }}
                    >{t('auth.register')}</button>
                  </div>
                  {authMode === 'login' ? (
                    <form className="auth-form" onSubmit={handleLogin}>
                      <input
                        type="email"
                        placeholder={t('auth.email')}
                        value={loginForm.email}
                        onChange={e => setLoginForm(f => ({...f, email: e.target.value}))}
                        required
                      />
                      <input
                        type="password"
                        placeholder={t('auth.password')}
                        value={loginForm.password}
                        onChange={e => setLoginForm(f => ({...f, password: e.target.value}))}
                        required
                      />
                      {loginError && <p className="form-error">{loginError}</p>}
                      <button type="submit" className="primary-action">{t('auth.login')}</button>
                    </form>
                  ) : (
                    <form className="auth-form" onSubmit={handleRegister}>
                      <input type="text" placeholder={t('auth.fullName')} value={registerForm.fullName} onChange={e => setRegisterForm(f => ({...f, fullName: e.target.value}))} required />
                      <input type="email" placeholder={t('auth.email')} value={registerForm.email} onChange={e => setRegisterForm(f => ({...f, email: e.target.value}))} required dir="ltr" />
                      <input type="password" placeholder={t('auth.password')} value={registerForm.password} onChange={e => setRegisterForm(f => ({...f, password: e.target.value}))} required />
                      <input type="password" placeholder={t('auth.confirmPassword')} value={registerForm.confirmPassword} onChange={e => setRegisterForm(f => ({...f, confirmPassword: e.target.value}))} required />
                      <select value={registerForm.preferredNeed} onChange={e => setRegisterForm(f => ({...f, preferredNeed: e.target.value}))}>
                        <option value="motor">{t('needs.motor')}</option>
                        <option value="visual">{t('needs.visual')}</option>
                        <option value="hearing">{t('needs.hearing')}</option>
                        <option value="cognitive">{t('needs.cognitive')}</option>
                      </select>
                      {registerError && <p className="form-error">{registerError}</p>}
                      <button type="submit" className="primary-action">{t('auth.register')}</button>
                    </form>
                  )}
                </div>
              )}
              <div className="access-panel compact-access">
                <p className="eyebrow">{t('accessibility.accessibility')}</p>
                <button onClick={() => setIsHighContrast(v => !v)}>
                  <ShieldCheck size={16} />
                  {t('accessibility.highContrast')}
                </button>
                <button onClick={() => setIsLargeText(v => !v)}>
                  <Accessibility size={16} />
                  {t('accessibility.largeText')}
                </button>
              </div>
            </div>
          </section>

          {/* Section Partenaires */}
          <section className="partners-banner">
            <div className="partners-content">
              <p className="eyebrow">{t('home.partners') ?? 'PARTENAIRES'}</p>
              <h2>{t('home.representAssociation') ?? 'Vous représentez une association ?'}</h2>
              <p>{t('home.joinHandicare') ?? 'Rejoignez HandiCare Maroc et rendez vos services accessibles aux citoyens.'}</p>
            </div>
            <button className="partners-cta" onClick={() => setSection('assoc-register')}>
              <HeartHandshake size={18} />
              {t('assocRegister.navLabel') ?? 'Inscrire mon association'}
            </button>
          </section>

          <section className="needs-section">
            <div className="section-heading">
              <h2>{t('home.ourServices') ?? 'Nos services'}</h2>
            </div>
            <div className="needs-grid">
              <div className={`need-card${selectedNeed === 'motor' ? ' selected' : ''}`} onClick={() => { setSelectedNeed('motor'); setSection('map'); }}>
                <Accessibility size={28} />
                <span>{t('needs.motor')}</span>
                <small>{t('needs.motorDesc')}</small>
                <strong>→</strong>
              </div>
              <div className={`need-card${selectedNeed === 'visual' ? ' selected' : ''}`} onClick={() => { setSelectedNeed('visual'); setSection('map'); }}>
                <Eye size={28} />
                <span>{t('needs.visual')}</span>
                <small>{t('needs.visualDesc')}</small>
                <strong>→</strong>
              </div>
              <div className={`need-card${selectedNeed === 'hearing' ? ' selected' : ''}`} onClick={() => { setSelectedNeed('hearing'); setSection('map'); }}>
                <Ear size={28} />
                <span>{t('needs.hearing')}</span>
                <small>{t('needs.hearingDesc')}</small>
                <strong>→</strong>
              </div>
              <div className={`need-card${selectedNeed === 'cognitive' ? ' selected' : ''}`} onClick={() => { setSelectedNeed('cognitive'); setSection('map'); }}>
                <HeartHandshake size={28} />
                <span>{t('needs.cognitive')}</span>
                <small>{t('needs.cognitiveDesc')}</small>
                <strong>→</strong>
              </div>
            </div>
          </section>
          <section className="needs-section">
            <div className="section-heading">
              <h2>{t('resources.title')}</h2>
            </div>
            <div className="needs-grid">
              <div className="need-card" onClick={() => { setSelectedType('DOCTOR'); setSection('map'); }}>
                <Stethoscope size={28} />
                <span>{t('resources.doctors')}</span>
                <small>{t('resourceTypes.doctor')}</small>
                <strong>→</strong>
              </div>
              <div className="need-card" onClick={() => { setSelectedType('ASSOCIATION'); setSection('map'); }}>
                <HeartHandshake size={28} />
                <span>{t('resources.associations')}</span>
                <small>{t('resourceTypes.association')}</small>
                <strong>→</strong>
              </div>
              <div className="need-card" onClick={() => { setSelectedType('TRANSPORT'); setSection('map'); }}>
                <Navigation size={28} />
                <span>{t('resources.transport')}</span>
                <small>{t('resourceTypes.transport')}</small>
                <strong>→</strong>
              </div>
              <div className="need-card" onClick={() => { setSelectedType('REHABILITATION_CENTER'); setSection('map'); }}>
                <Building2 size={28} />
                <span>{t('resources.rehabilitations')}</span>
                <small>{t('resourceTypes.reeducation')}</small>
                <strong>→</strong>
              </div>
              <div className="need-card" onClick={() => { setSelectedType('EMERGENCY'); setSection('map'); }}>
                <Ambulance size={28} />
                <span>{t('resources.emergencies')}</span>
                <small>{t('resourceTypes.urgence')}</small>
                <strong>→</strong>
              </div>
              <div className="need-card" onClick={() => { setSelectedType('PHARMACY'); setSection('map'); }}>
                <Users size={28} />
                <span>{t('resources.pharmacies')}</span>
                <small>{t('resourceTypes.pharmacy')}</small>
                <strong>→</strong>
              </div>
              <div className="need-card" onClick={() => { setSelectedType('HOSPITAL'); setSection('map'); }}>
                <Building2 size={28} />
                <span>{t('resourceTypes.hospital')}</span>
                <small>{t('resourceTypes.hospital')}</small>
                <strong>→</strong>
              </div>
              <div className="need-card" onClick={() => { setSelectedType('CABINET'); setSection('map'); }}>
                <Stethoscope size={28} />
                <span>{t('resourceTypes.cabinet')}</span>
                <small>{t('resourceTypes.cabinet')}</small>
                <strong>→</strong>
              </div>
              <div className="need-card" onClick={() => { setSelectedType('EVENT'); setSection('map'); }}>
                <CalendarDays size={28} />
                <span>{t('resources.events')}</span>
                <small>{t('resourceTypes.event')}</small>
                <strong>→</strong>
              </div>
              <div className="need-card" onClick={() => { setSelectedType('ADMINISTRATIVE_SUPPORT'); setSection('map'); }}>
                <ClipboardList size={28} />
                <span>{t('resourceTypes.adminSupport')}</span>
                <small>{t('resourceTypes.adminSupport')}</small>
                <strong>→</strong>
              </div>
            </div>
          </section>
          </>
        )}
        
        {section === 'map' && (
          <section className="map-section">
            <div className="section-heading">
              <p className="eyebrow">{t('mapPage.supportMapForMotorDisability')}</p>
              <h1>{t('map.title')}</h1>
              <p>{t('mapPage.includes')}</p>
            </div>
            {/* Filtres au-dessus de la carte */}
            <div className="map-tools-bar">
              <div className="map-search">
                <Search size={16} />
                <input
                  type="text"
                  placeholder={t('forms.searchByNameOrService')}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
                <option value="ALL">{t('map.filterByType')}</option>
                <option value="DOCTOR">{t('resourceTypes.doctor')}</option>
                <option value="ASSOCIATION">{t('resourceTypes.association')}</option>
                <option value="PHARMACY">{t('resourceTypes.pharmacy')}</option>
                <option value="REHABILITATION_CENTER">{t('resourceTypes.reeducation')}</option>
                <option value="HOSPITAL">{t('resourceTypes.hospital')}</option>
                <option value="CABINET">{t('resourceTypes.cabinet')}</option>
                <option value="TRANSPORT">{t('resourceTypes.transport')}</option>
                <option value="EMERGENCY">{t('resourceTypes.urgence')}</option>
                <option value="EVENT">{t('resourceTypes.event')}</option>
                <option value="ADMINISTRATIVE_SUPPORT">{t('resourceTypes.adminSupport')}</option>
              </select>
              <select value={selectedDistrict} onChange={(e) => setSelectedDistrict(e.target.value)}>
                <option value="all">{t('forms.allDistricts')}</option>
                {districts.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={mapSort} onChange={(e) => setMapSort(e.target.value)}>
                <option value="smart">{t('map.sortSmart')}</option>
                <option value="name">{t('map.sortName')}</option>
                <option value="rating">{t('map.sortRating')}</option>
                <option value="reviews">{t('map.sortReviews')}</option>
                <option value="favorites">{t('map.sortFavorites')}</option>
                <option value="members">{t('map.sortMembers')}</option>
              </select>
            </div>
            <div className="map-layout">
              {/* Liste des ressources à gauche */}
              <div className="resource-panel">
                <div className="resource-list">
                  {(() => {
                    const filtered = resources
                      .filter(r => selectedType === 'ALL' || r.type === selectedType)
                      .filter(r => selectedDistrict === 'all' || r.district === selectedDistrict || (r.address ?? '').toLowerCase().includes(selectedDistrict.toLowerCase().replace('-', ' ')))
                      .filter(r => !query || r.name.toLowerCase().includes(query.toLowerCase()) || (r.description ?? '').toLowerCase().includes(query.toLowerCase()))
                      .sort((a, b) => smartSort(a, b, mapSort));

                    if (filtered.length === 0) return (
                      <div className="empty-state"><p>{t('map.noResults')}</p></div>
                    );

                    const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
                    const page = Math.min(mapPage, totalPages);
                    const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

                    return (
                      <>
                        {paginated.map(resource => (
                          <div key={resource.id} className="resource-card">
                            <div className="resource-card-header">
                              <span className="type-pill" style={{background: TYPE_COLORS[resource.type] ?? '#116a64'}}>{(TYPE_LABELS[resource.type])?.[language] ?? resource.type}</span>
                              {resource.verified && <span className="verified"><ShieldCheck size={12} />{t('forms.verified')}</span>}
                            </div>
                            <h3>{resource.name}</h3>
                            {resource.description && <p className="resource-card-desc">{resource.description}</p>}
                            <div className="resource-stats">
                              <div className="stat-box"><span className="stat-value">{resource.averageRating ? resource.averageRating.toFixed(1) : '—'}</span><span className="stat-label">{t('map.statRating')}</span></div>
                              <div className="stat-box"><span className="stat-value">{resource.reviewCount ?? 0}</span><span className="stat-label">{t('map.statReviews')}</span></div>
                              <div className="stat-box"><span className="stat-value">{resource.likeCount ?? 0}</span><span className="stat-label">{t('map.statFavorites')}</span></div>
                              <div className="stat-box"><span className="stat-value">{resource.memberCount ?? 0}</span><span className="stat-label">{t('map.statMembers')}</span></div>
                            </div>
                            <dl>
                              <dt><MapPin size={13} /> {t('resources.address')}</dt>
                              <dd>{resource.address}</dd>
                              {resource.phone && <><dt><Phone size={13} /> {t('resources.phone')}</dt>
                              <dd><a href={`tel:${resource.phone}`} dir="ltr" className="phone-number">{resource.phone}</a></dd></>}
                              {(resource.hours ?? resource.openingHours) && <><dt><CalendarDays size={13} /> {t('resources.hours')}</dt>
                              <dd>{resource.hours ?? resource.openingHours}</dd></>}
                            </dl>
                            <div className="resource-card-actions">
                              {(resource.lat || resource.latitude) && (resource.lng || resource.longitude) && (
                                <a className="btn-location" href={`https://www.openstreetmap.org/?mlat=${resource.lat ?? resource.latitude}&mlon=${resource.lng ?? resource.longitude}#map=17/${resource.lat ?? resource.latitude}/${resource.lng ?? resource.longitude}`} target="_blank" rel="noopener noreferrer">
                                  <MapPin size={14} />{t('map.viewLocation')}
                                </a>
                              )}
                              {(resource.lat || resource.latitude) && (resource.lng || resource.longitude) && (
                                <a className="btn-itinerary" href={`https://www.google.com/maps/dir/?api=1&destination=${resource.lat ?? resource.latitude},${resource.lng ?? resource.longitude}`} target="_blank" rel="noopener noreferrer">
                                  <Navigation size={14} />{t('map.openItinerary')}
                                </a>
                              )}
                            </div>
                            <div className="resource-actions">
                              <LikeButton resourceId={resource.id} authToken={authToken} t={t} />
                              <CommunityButton resourceId={resource.id} authToken={authToken} t={t} />
                            </div>
                            <ReviewSection resourceId={resource.id} authToken={authToken} t={t} />
                          </div>
                        ))}
                        {totalPages > 1 && (
                          <div className="pagination">
                            <button disabled={page <= 1} onClick={() => setMapPage(p => p - 1)}>←</button>
                            {(() => {
                              const pages = [];
                              const showMax = 5;
                              let start = Math.max(1, page - Math.floor(showMax / 2));
                              let end = Math.min(totalPages, start + showMax - 1);
                              if (end - start < showMax - 1) start = Math.max(1, end - showMax + 1);
                              if (start > 1) { pages.push(1); if (start > 2) pages.push('...'); }
                              for (let i = start; i <= end; i++) pages.push(i);
                              if (end < totalPages) { if (end < totalPages - 1) pages.push('...'); pages.push(totalPages); }
                              return pages.map((p, idx) => p === '...'
                                ? <span key={`dots-${idx}`} className="pagination-dots">…</span>
                                : <button key={p} className={p === page ? 'pagination-active' : ''} onClick={() => setMapPage(p)}>{p}</button>
                              );
                            })()}
                            <button disabled={page >= totalPages} onClick={() => setMapPage(p => p + 1)}>→</button>
                            <span className="pagination-info">{page}/{totalPages}</span>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
              {/* Carte Leaflet à droite */}
              <div style={{width:'520px', flexShrink:0}}>
                <LeafletMap
                  resources={resources}
                  selectedType={selectedType}
                  selectedDistrict={selectedDistrict}
                  query={query}
                  language={language}
                />
              </div>
            </div>
          </section>
        )}
        
        {section === 'assoc-register' && (
          <section className="association-signup">
            <div className="section-heading">
              <p className="eyebrow">HandiCare Maroc</p>
              <h1>{t('assocRegister.title')}</h1>
              <p>{t('assocRegister.subtitle')}</p>
            </div>
            {assocSuccess ? (
              <div className="form-success">
                <h2>{t('assocRegister.successTitle')}</h2>
                <p>{t('assocRegister.successMsg')}</p>
                <p style={{fontSize:'0.9rem',color:'var(--muted)'}}>{t('forms.informationPending')}</p>
              </div>
            ) : (
              <form className="association-form" onSubmit={handleAssocRegister}>
                <input required placeholder={t('forms.associationName')} value={assocForm.associationName} onChange={e => setAssocForm(f => ({...f, associationName: e.target.value}))} />
                <input required type="email" placeholder={t('forms.associationEmail')} value={assocForm.email} onChange={e => setAssocForm(f => ({...f, email: e.target.value}))} dir="ltr" />
                <input required type="password" placeholder={t('forms.associationPassword')} value={assocForm.passwordHash} onChange={e => setAssocForm(f => ({...f, passwordHash: e.target.value}))} />
                <input required type="password" placeholder={t('auth.confirmPassword')} value={assocForm.confirmPassword} onChange={e => setAssocForm(f => ({...f, confirmPassword: e.target.value}))} />
                <input required placeholder={t('forms.contactPerson')} value={assocForm.contactPerson} onChange={e => setAssocForm(f => ({...f, contactPerson: e.target.value}))} />
                <input required type="tel" placeholder={t('forms.publicPhone')} value={assocForm.phone} onChange={e => setAssocForm(f => ({...f, phone: e.target.value}))} dir="ltr" />
                <input required placeholder={t('forms.address')} value={assocForm.address} onChange={e => setAssocForm(f => ({...f, address: e.target.value}))} style={{gridColumn:'span 2'}} />
                {/* Coordonnées GPS avec carte de prévisualisation */}
                <div style={{gridColumn:'1/-1', background:'var(--soft)', borderRadius:'8px', padding:'1rem', display:'grid', gap:'0.75rem'}}>
                  <p style={{margin:0, fontWeight:800, fontSize:'0.9rem'}}>
                    📍 {t('forms.latitude')} / {t('forms.longitude')} —{' '}
                    <a
                      href="https://www.openstreetmap.org/#map=13/33.5731/-7.5898"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{color:'var(--primary)', fontWeight:700}}
                    >
                      Ouvrir OpenStreetMap →
                    </a>
                    <span style={{color:'var(--muted)', fontWeight:400, fontSize:'0.82rem', display:'block', marginTop:'0.25rem'}}>
                      Cliquez sur votre emplacement sur la carte, puis copiez les coordonnées depuis l'URL (ex: #map=17/<strong>33.5861</strong>/<strong>-7.6358</strong>)
                    </span>
                  </p>
                  <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem'}}>
                    <input
                      type="text"
                      inputMode="decimal"
                      pattern="[0-9]+[.,][0-9]+"
                      required
                      placeholder={t('forms.latitude') + ' (ex: 33.5861)'}
                      value={assocForm.latitude}
                      onChange={e => setAssocForm(f => ({...f, latitude: e.target.value.replace(',', '.')}))}
                      dir="ltr"
                      className="ltr-data"
                    />
                    <input
                      type="text"
                      inputMode="decimal"
                      pattern="-?[0-9]+[.,][0-9]+"
                      required
                      placeholder={t('forms.longitude') + ' (ex: -7.6358)'}
                      value={assocForm.longitude}
                      onChange={e => setAssocForm(f => ({...f, longitude: e.target.value.replace(',', '.')}))}
                      dir="ltr"
                      className="ltr-data"
                    />
                  </div>
                  {assocForm.latitude && assocForm.longitude && (
                    <div style={{borderRadius:'6px', overflow:'hidden', height:'200px', position:'relative'}}>
                      <iframe
                        title="Prévisualisation position"
                        style={{width:'100%', height:'100%', border:0}}
                        src={`https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(assocForm.longitude)-0.01}%2C${parseFloat(assocForm.latitude)-0.007}%2C${parseFloat(assocForm.longitude)+0.01}%2C${parseFloat(assocForm.latitude)+0.007}&layer=mapnik&marker=${assocForm.latitude}%2C${assocForm.longitude}`}
                      />
                      <div style={{position:'absolute', bottom:'0.5rem', left:'0.5rem', background:'white', borderRadius:'4px', padding:'0.25rem 0.5rem', fontSize:'0.78rem', color:'var(--ink)', fontFamily:'monospace', direction:'ltr'}}>
                        {parseFloat(assocForm.latitude).toFixed(4)}, {parseFloat(assocForm.longitude).toFixed(4)}
                      </div>
                    </div>
                  )}
                </div>
                <textarea required placeholder={t('forms.servicesProvided')} value={assocForm.services} onChange={e => setAssocForm(f => ({...f, services: e.target.value}))} />
                <textarea required placeholder={t('forms.shortDescription')} value={assocForm.description} onChange={e => setAssocForm(f => ({...f, description: e.target.value}))} />
                {/* Types de handicap pris en charge */}
                <div style={{gridColumn:'1/-1'}}>
                  <p style={{margin:'0 0 0.5rem', fontWeight:700, fontSize:'0.88rem'}}>{t('forms.disabilityTypesSupported')}</p>
                  <div className="needs-checkboxes" style={{margin:0}}>
                    {needs.map(need => {
                      const keys = (assocForm.disabilityKeys ?? '').split(',').map(k => k.trim()).filter(Boolean);
                      const checked = keys.includes(need);
                      return (
                        <label key={need} className={`need-checkbox${checked ? ' checked' : ''}`}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const next = checked
                                ? keys.filter(k => k !== need)
                                : [...keys, need];
                              setAssocForm(f => ({...f, disabilityKeys: next.join(',')}));
                            }}
                          />
                          {t(`needs.${need}`)}
                        </label>
                      );
                    })}
                  </div>
                </div>
                {assocError && <p className="form-error" style={{gridColumn:'1/-1'}}>{assocError}</p>}
                <button type="submit" className="primary-action" style={{gridColumn:'1/-1'}}>
                  <Plus size={16} />{t('forms.submitForVerification')}
                </button>
                <p style={{gridColumn:'1/-1', color:'var(--muted)', fontSize:'0.88rem'}}>{t('forms.informationPending')}</p>
              </form>
            )}
          </section>
        )}

        {section === 'admin' && currentAdmin?.accountType === 'ADMIN' && (
          <AdminDashboard authToken={authToken} t={t} language={language} />
        )}

        {section === 'resources' && (
          <section className="resources-section">
            <div className="section-heading">
              <h1>{t('resources.title')}</h1>
            </div>

            {/* Barre de recherche + filtres type/district */}
            <div className="map-tools-bar" style={{marginBottom:'0.75rem'}}>
              <div className="map-search">
                <Search size={16} />
                <input
                  type="text"
                  placeholder={t('forms.searchByNameOrService')}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)} className="filter-select">
                <option value="ALL">{t('map.filterByType')}</option>
                <option value="DOCTOR">{t('resourceTypes.doctor')}</option>
                <option value="ASSOCIATION">{t('resourceTypes.association')}</option>
                <option value="PHARMACY">{t('resourceTypes.pharmacy')}</option>
                <option value="HOSPITAL">{t('resourceTypes.hospital')}</option>
                <option value="CABINET">{t('resourceTypes.cabinet')}</option>
                <option value="TRANSPORT">{t('resourceTypes.transport')}</option>
                <option value="REHABILITATION_CENTER">{t('resourceTypes.reeducation')}</option>
                <option value="EMERGENCY">{t('resourceTypes.urgence')}</option>
                <option value="EVENT">{t('resourceTypes.event')}</option>
                <option value="ADMINISTRATIVE_SUPPORT">{t('resourceTypes.adminSupport')}</option>
              </select>
              <select value={selectedDistrict} onChange={(e) => setSelectedDistrict(e.target.value)} className="filter-select">
                <option value="all">{t('forms.allDistricts')}</option>
                {districts.map(district => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
              <select value={resourceSort} onChange={(e) => setResourceSort(e.target.value)} className="filter-select">
                <option value="smart">{t('map.sortSmart')}</option>
                <option value="name">{t('map.sortName')}</option>
                <option value="rating">{t('map.sortRating')}</option>
                <option value="reviews">{t('map.sortReviews')}</option>
                <option value="favorites">{t('map.sortFavorites')}</option>
                <option value="members">{t('map.sortMembers')}</option>
              </select>
            </div>

            {/* Checkboxes handicap */}
            <div className="needs-checkboxes">
              <span className="needs-checkboxes-label">{t('resources.filterByNeed')}</span>
              {needs.map(need => (
                <label key={need} className={`need-checkbox${selectedNeeds.includes(need) ? ' checked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={selectedNeeds.includes(need)}
                    onChange={() => toggleNeed(need)}
                  />
                  {t(`needs.${need}`)}
                </label>
              ))}
              {selectedNeeds.length > 0 && (
                <button className="clear-needs-btn" onClick={() => setSelectedNeeds([])}>
                  ✕ {t('resources.clearFilters')}
                </button>
              )}
            </div>

            {/* Liste des ressources */}
            <div className="resources-list">
              {(() => {
                const filtered = resources
                  .filter(r => selectedType === 'ALL' || r.type === selectedType)
                  .filter(r => selectedDistrict === 'all' || (r.district === selectedDistrict) || (r.address ?? '').toLowerCase().includes(selectedDistrict.toLowerCase().replace('-', ' ')))
                  .filter(r => !query || r.name.toLowerCase().includes(query.toLowerCase()) || (r.description ?? '').toLowerCase().includes(query.toLowerCase()))
                  .filter(r => selectedNeeds.length === 0 || selectedNeeds.some(n => (r.disabilityKeys ?? '').toLowerCase().includes(n)))
                  .sort((a, b) => smartSort(a, b, resourceSort));

                if (filtered.length === 0) return (
                  <div className="empty-state"><p>{t('resources.noResources')}</p></div>
                );

                const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
                const page = Math.min(currentPage, totalPages);
                const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

                return (
                  <>
                    {paginated.map(resource => (
                  <div key={resource.id} className="resource-card">
                    <div className="resource-card-header">
                      <div style={{display:'flex', alignItems:'center', gap:'0.5rem', flexWrap:'wrap'}}>
                        <span className="type-pill" style={{background: TYPE_COLORS[resource.type] ?? '#116a64'}}>
                          {(TYPE_LABELS[resource.type])?.[language] ?? resource.type}
                        </span>
                        {resource.verified && (
                          <span className="verified"><ShieldCheck size={12} />{t('forms.verified')}</span>
                        )}
                      </div>
                      <button
                        className="map-link-btn"
                        onClick={() => goToResource(resource)}
                        title={t('resources.viewOnMap')}
                      >
                        <MapPin size={14} /> {t('resources.viewOnMap')}
                      </button>
                    </div>

                    <h3 style={{margin:'0.5rem 0 0.25rem', fontSize:'1.05rem'}}>{resource.name}</h3>
                    {resource.description && (
                      <p className="resource-description">{resource.description}</p>
                    )}
                    <div className="resource-stats">
                      <div className="stat-box"><span className="stat-value">{resource.averageRating ? resource.averageRating.toFixed(1) : '—'}</span><span className="stat-label">{t('map.statRating')}</span></div>
                      <div className="stat-box"><span className="stat-value">{resource.reviewCount ?? 0}</span><span className="stat-label">{t('map.statReviews')}</span></div>
                      <div className="stat-box"><span className="stat-value">{resource.likeCount ?? 0}</span><span className="stat-label">{t('map.statFavorites')}</span></div>
                      <div className="stat-box"><span className="stat-value">{resource.memberCount ?? 0}</span><span className="stat-label">{t('map.statMembers')}</span></div>
                    </div>

                    <div className="resource-details">
                      {resource.address && (
                        <div className="detail-item">
                          <MapPin size={15} />
                          <span>{resource.address}</span>
                        </div>
                      )}
                      {resource.phone && (
                        <div className="detail-item">
                          <Phone size={15} />
                          <a href={`tel:${resource.phone}`} dir="ltr" className="phone-number">{resource.phone}</a>
                        </div>
                      )}
                      {resource.email && (
                        <div className="detail-item">
                          <MessageCircle size={15} />
                          <a href={`mailto:${resource.email}`} dir="ltr" className="ltr-data">{resource.email}</a>
                        </div>
                      )}
                      {(resource.hours ?? resource.openingHours) && (
                        <div className="detail-item">
                          <CalendarDays size={15} />
                          <span>{resource.hours ?? resource.openingHours}</span>
                        </div>
                      )}
                      {resource.disabilityKeys && (
                        <div className="detail-item" style={{flexWrap:'wrap', gap:'0.3rem'}}>
                          {resource.disabilityKeys.split(',').map(k => k.trim()).filter(Boolean).map(k => (
                            <span key={k} className="need-tag">{t(`needs.${k}`, k)}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="resource-actions">
                      <LikeButton resourceId={resource.id} authToken={authToken} t={t} />
                      <CommunityButton resourceId={resource.id} authToken={authToken} t={t} />
                    </div>
                    <ReviewSection resourceId={resource.id} authToken={authToken} t={t} />
                  </div>
                ))}
                    {totalPages > 1 && (
                      <div className="pagination">
                        <button disabled={page <= 1} onClick={() => setCurrentPage(p => p - 1)}>←</button>
                        {(() => {
                          const pages = [];
                          const showMax = 5;
                          let start = Math.max(1, page - Math.floor(showMax / 2));
                          let end = Math.min(totalPages, start + showMax - 1);
                          if (end - start < showMax - 1) start = Math.max(1, end - showMax + 1);
                          if (start > 1) { pages.push(1); if (start > 2) pages.push('...'); }
                          for (let i = start; i <= end; i++) pages.push(i);
                          if (end < totalPages) { if (end < totalPages - 1) pages.push('...'); pages.push(totalPages); }
                          return pages.map((p, idx) => p === '...' 
                            ? <span key={`dots-${idx}`} className="pagination-dots">…</span>
                            : <button key={p} className={p === page ? 'pagination-active' : ''} onClick={() => setCurrentPage(p)}>{p}</button>
                          );
                        })()}
                        <button disabled={page >= totalPages} onClick={() => setCurrentPage(p => p + 1)}>→</button>
                        <span className="pagination-info">{page}/{totalPages}</span>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </section>
        )}
        {section === 'community' && (
          <CommunityPage posts={communityPosts} setPosts={setCommunityPosts} authToken={authToken} />
        )}

        {section === 'chat' && (
          <ChatPage authToken={authToken} />
        )}
      </main>
      <HoverSpeak language={language} />
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
