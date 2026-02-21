'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import {
  GiDiceSixFacesTwo,
  GiPencilBrush,
  GiBookmarklet,
  GiPartyPopper,
  GiCampingTent,
  GiPalmTree,
  GiMountainRoad,
  GiHouse,
  GiTreehouse,
  GiAirplaneDeparture,
  GiCardPlay,
  GiPerspectiveDiceSixFacesRandom,
  GiNotebook,
  GiPencil,
  GiSmartphone,
  GiCheckMark,
  GiSandsOfTime
} from 'react-icons/gi'
import {
  FiHome,
  FiHeart,
  FiInfo,
  FiSend,
  FiMessageCircle,
  FiX,
  FiChevronDown,
  FiUsers,
  FiClock,
  FiBookmark,
  FiLoader,
  FiAlertCircle,
  FiRefreshCw,
  FiMenu,
  FiChevronLeft,
  FiTrash2,
  FiFilter,
  FiStar,
  FiZap
} from 'react-icons/fi'

// ─── Constants ───────────────────────────────────────────────────────────────

const AGENT_ID = '6999579ef67b8495c7543b31'
const FAVORITES_KEY = 'holiday-game-genie-favorites'

// ─── Types ───────────────────────────────────────────────────────────────────

interface GameVariation {
  name: string
  description: string
}

interface Game {
  name: string
  type: 'storytelling' | 'drawing' | string
  playerCount: string
  estimatedTime: string
  description: string
  rules: string[]
  setupSteps: string[]
  materials: string[]
  difficulty: 'easy' | 'medium' | 'hard' | string
  variations: GameVariation[]
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  games?: Game[]
}

// ─── Sample Data ─────────────────────────────────────────────────────────────

const SAMPLE_GAMES: Game[] = [
  {
    name: 'Sunset Story Chain',
    type: 'storytelling',
    playerCount: '3-8',
    estimatedTime: '15 min',
    description: 'Each player adds a sentence to build a collaborative adventure story set during a tropical sunset.',
    rules: [
      'Sit in a circle. The youngest player starts.',
      'Each player adds exactly one sentence to the story.',
      'The story must include at least one tropical element.',
      'If a player hesitates for more than 10 seconds, they must include a plot twist.',
      'The game ends after 3 full rounds or when the group agrees on a natural ending.'
    ],
    setupSteps: [
      'Gather all players in a circle.',
      'Choose a starting player (youngest goes first).',
      'Decide on a setting prompt: "Once upon a time, on a beautiful beach..."'
    ],
    materials: ['No materials needed'],
    difficulty: 'easy',
    variations: [
      { name: 'Genre Twist', description: 'Each round switches genre: comedy, mystery, sci-fi.' },
      { name: 'One-Word Story', description: 'Each player adds only one word instead of a full sentence.' }
    ]
  },
  {
    name: 'Destination Doodle Dash',
    type: 'drawing',
    playerCount: '2-6',
    estimatedTime: '20 min',
    description: 'Players race to draw vacation-themed prompts while others guess. Think Pictionary with a holiday twist!',
    rules: [
      'One player draws while others guess.',
      'Drawing time is 60 seconds per round.',
      'No letters, numbers, or symbols allowed in drawings.',
      'First correct guesser earns 2 points; drawer earns 1 point.',
      'Play until someone reaches 10 points.'
    ],
    setupSteps: [
      'Prepare slips of paper with vacation-themed words.',
      'Divide into teams or play individually.',
      'Set a timer for 60 seconds per round.',
      'Have paper and pens/markers ready for each drawer.'
    ],
    materials: ['Paper', 'Pens/Markers'],
    difficulty: 'easy',
    variations: [
      { name: 'Blind Draw', description: 'The drawer must close their eyes while drawing.' },
      { name: 'Team Relay', description: 'Two players from the same team draw simultaneously on one paper.' }
    ]
  },
  {
    name: 'Mystery at the Cabin',
    type: 'storytelling',
    playerCount: '4-8',
    estimatedTime: '30 min',
    description: 'A collaborative mystery game where each player is assigned a secret role and must unravel who stole the holiday treats.',
    rules: [
      'One player is secretly the "treat thief" chosen by card draw.',
      'Players take turns asking yes/no questions to narrow down suspects.',
      'Each player must stay in character for their assigned persona.',
      'After 3 rounds of questioning, players vote on who they think is the thief.',
      'The thief wins if they are not correctly identified.'
    ],
    setupSteps: [
      'Write character names on slips of paper.',
      'Include one "thief" card in the mix.',
      'Each player draws a card secretly.',
      'Read aloud the scenario: "Someone has stolen all the holiday treats!"',
      'Begin the first round of questioning.'
    ],
    materials: ['Paper', 'Pens/Markers'],
    difficulty: 'medium',
    variations: [
      { name: 'Double Agent', description: 'Add a second thief who must secretly cooperate with the first.' },
      { name: 'Evidence Cards', description: 'Introduce clue cards that players can discover throughout the game.' }
    ]
  },
  {
    name: 'Landscape Relay',
    type: 'drawing',
    playerCount: '4-10',
    estimatedTime: '15 min',
    description: 'Teams collaboratively draw a vacation landscape, each player adding one element in 30 seconds before passing the paper.',
    rules: [
      'Each team gets one large sheet of paper.',
      'Players take 30-second turns adding to the drawing.',
      'You cannot erase or modify what previous players drew.',
      'The drawing must tell a visual story about a holiday destination.',
      'After all players have drawn, teams present and vote on the best landscape.'
    ],
    setupSteps: [
      'Form teams of 2-5 players.',
      'Give each team a large sheet of paper and colored markers.',
      'Set a 30-second timer.',
      'Decide a theme: beach, mountain, city, or fantasy destination.'
    ],
    materials: ['Paper', 'Pens/Markers'],
    difficulty: 'easy',
    variations: [
      { name: 'Themed Rounds', description: 'Each round has a specific element to add: sky, buildings, people, animals.' },
      { name: 'Blindfolded Round', description: 'One round per team is done blindfolded for extra laughs.' }
    ]
  }
]

// ─── Locations ───────────────────────────────────────────────────────────────

const LOCATIONS = [
  { value: 'beach', label: 'Beach' },
  { value: 'cabin', label: 'Cabin' },
  { value: 'road-trip', label: 'Road Trip' },
  { value: 'camping', label: 'Camping' },
  { value: 'hotel', label: 'Hotel' },
  { value: 'backyard', label: 'Backyard' },
  { value: 'park', label: 'Park' },
  { value: 'airport-plane', label: 'Airport / Plane' },
]

const AGE_RANGES = [
  { value: 'kids-3-7', label: 'Kids 3-7' },
  { value: 'kids-8-12', label: 'Kids 8-12' },
  { value: 'teens-13-17', label: 'Teens 13-17' },
  { value: 'adults', label: 'Adults' },
  { value: 'mixed-family', label: 'Mixed Family' },
]

const MATERIAL_OPTIONS = [
  { value: 'paper', label: 'Paper' },
  { value: 'pens-markers', label: 'Pens/Markers' },
  { value: 'phone-only', label: 'Phone Only' },
  { value: 'cards', label: 'Cards' },
  { value: 'dice', label: 'Dice' },
  { value: 'no-materials', label: 'No Materials' },
]

const DURATION_OPTIONS = [
  { value: 'quick', label: 'Quick 5-min' },
  { value: 'medium', label: 'Medium 15-min' },
  { value: 'long', label: 'Long 30-min+' },
]

// ─── Helpers ─────────────────────────────────────────────────────────────────

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function parseGamesFromResult(result: any): Game[] {
  let games: Game[] = []
  if (!result?.success) return games

  const r = result?.response?.result
  if (r) {
    if (Array.isArray(r?.games)) {
      games = r.games
    } else if (typeof r === 'string') {
      try {
        const parsed = JSON.parse(r)
        if (Array.isArray(parsed?.games)) games = parsed.games
      } catch { /* ignore */ }
    } else if (typeof r === 'object') {
      const keys = Object.keys(r)
      for (const key of keys) {
        if (Array.isArray(r[key])) {
          const arr = r[key]
          if (arr.length > 0 && arr[0]?.name && arr[0]?.description) {
            games = arr
            break
          }
        }
      }
    }
  }

  if (games.length === 0 && result?.raw_response) {
    try {
      const parsed = JSON.parse(result.raw_response)
      if (Array.isArray(parsed?.result?.games)) games = parsed.result.games
      else if (Array.isArray(parsed?.games)) games = parsed.games
    } catch { /* ignore */ }
  }

  return games.map(g => ({
    name: g?.name ?? 'Untitled Game',
    type: g?.type ?? 'storytelling',
    playerCount: g?.playerCount ?? 'Any',
    estimatedTime: g?.estimatedTime ?? 'Varies',
    description: g?.description ?? '',
    rules: Array.isArray(g?.rules) ? g.rules : [],
    setupSteps: Array.isArray(g?.setupSteps) ? g.setupSteps : [],
    materials: Array.isArray(g?.materials) ? g.materials : [],
    difficulty: g?.difficulty ?? 'medium',
    variations: Array.isArray(g?.variations) ? g.variations.map((v: any) => ({
      name: v?.name ?? '',
      description: v?.description ?? ''
    })) : [],
  }))
}

function getDifficultyColor(difficulty: string): string {
  switch (difficulty?.toLowerCase()) {
    case 'easy': return 'bg-emerald-100 text-emerald-700 border-emerald-200'
    case 'medium': return 'bg-amber-100 text-amber-700 border-amber-200'
    case 'hard': return 'bg-red-100 text-red-700 border-red-200'
    default: return 'bg-muted text-muted-foreground'
  }
}

function getTypeColor(type: string): string {
  if (type?.toLowerCase() === 'drawing') return 'bg-red-50 text-red-600 border-red-200'
  return 'bg-orange-50 text-orange-600 border-orange-200'
}

function getLocationIcon(value: string) {
  switch (value) {
    case 'beach': return <GiPalmTree className="w-4 h-4" />
    case 'cabin': return <GiTreehouse className="w-4 h-4" />
    case 'road-trip': return <GiMountainRoad className="w-4 h-4" />
    case 'camping': return <GiCampingTent className="w-4 h-4" />
    case 'hotel': return <GiHouse className="w-4 h-4" />
    case 'backyard': return <GiHouse className="w-4 h-4" />
    case 'park': return <GiPalmTree className="w-4 h-4" />
    case 'airport-plane': return <GiAirplaneDeparture className="w-4 h-4" />
    default: return <GiPalmTree className="w-4 h-4" />
  }
}

function getMaterialIcon(value: string) {
  switch (value) {
    case 'paper': return <GiNotebook className="w-3.5 h-3.5" />
    case 'pens-markers': return <GiPencil className="w-3.5 h-3.5" />
    case 'phone-only': return <GiSmartphone className="w-3.5 h-3.5" />
    case 'cards': return <GiCardPlay className="w-3.5 h-3.5" />
    case 'dice': return <GiPerspectiveDiceSixFacesRandom className="w-3.5 h-3.5" />
    case 'no-materials': return <GiCheckMark className="w-3.5 h-3.5" />
    default: return null
  }
}

// ─── ErrorBoundary ───────────────────────────────────────────────────────────

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Sub-Components ──────────────────────────────────────────────────────────

function SidebarNav({
  activeView,
  setActiveView,
  collapsed,
  setCollapsed,
  favoritesCount,
}: {
  activeView: string
  setActiveView: (v: string) => void
  collapsed: boolean
  setCollapsed: (v: boolean) => void
  favoritesCount: number
}) {
  const navItems = [
    { id: 'home', label: 'Home', icon: <FiHome className="w-5 h-5" /> },
    { id: 'favorites', label: 'Favorites', icon: <FiHeart className="w-5 h-5" />, badge: favoritesCount },
    { id: 'about', label: 'About', icon: <FiInfo className="w-5 h-5" /> },
  ]

  return (
    <div className={cn(
      "flex flex-col h-full border-r border-border/40 transition-all duration-300",
      collapsed ? "w-16" : "w-56"
    )} style={{ background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(16px)' }}>
      <div className="p-4 flex items-center justify-between">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <GiDiceSixFacesTwo className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-serif font-bold text-sm leading-tight text-foreground">Holiday</h1>
              <h1 className="font-serif font-bold text-sm leading-tight text-primary">Game Genie</h1>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center mx-auto">
            <GiDiceSixFacesTwo className="w-5 h-5 text-primary-foreground" />
          </div>
        )}
      </div>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="mx-auto mb-2 p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground"
      >
        {collapsed ? <FiMenu className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
      </button>

      <Separator className="opacity-40" />

      <nav className="flex-1 p-2 space-y-1 mt-2">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
              activeView === item.id
                ? "bg-primary/10 text-primary shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {item.icon}
            {!collapsed && <span>{item.label}</span>}
            {!collapsed && item.badge !== undefined && item.badge > 0 && (
              <Badge variant="secondary" className="ml-auto text-xs h-5 px-1.5 bg-primary/10 text-primary">{item.badge}</Badge>
            )}
          </button>
        ))}
      </nav>

      {!collapsed && (
        <div className="p-4">
          <div className="bg-white/50 backdrop-blur-sm rounded-xl p-3 border border-white/20">
            <div className="flex items-center gap-2 mb-1">
              <FiZap className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-semibold text-foreground">Agent Status</span>
            </div>
            <p className="text-xs text-muted-foreground">Game Idea Generator</p>
            <div className="flex items-center gap-1.5 mt-1">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-emerald-600 font-medium">Online</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function TripContextForm({
  formData,
  setFormData,
  onGenerate,
  loading,
}: {
  formData: {
    location: string
    players: number
    ageRange: string
    gameType: string
    materials: string[]
    duration: string
  }
  setFormData: React.Dispatch<React.SetStateAction<typeof formData & { location: string; players: number; ageRange: string; gameType: string; materials: string[]; duration: string }>>
  onGenerate: () => void
  loading: boolean
}) {
  const toggleMaterial = (mat: string) => {
    setFormData(prev => ({
      ...prev,
      materials: prev.materials.includes(mat)
        ? prev.materials.filter(m => m !== mat)
        : [...prev.materials, mat],
    }))
  }

  return (
    <Card className="bg-white/60 backdrop-blur-md border border-white/30 shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="font-serif text-lg flex items-center gap-2">
          <GiPartyPopper className="w-5 h-5 text-primary" />
          Trip Context
        </CardTitle>
        <CardDescription className="text-xs">Tell us about your holiday setup</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Location */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">Location / Setting</Label>
          <Select value={formData.location} onValueChange={(val) => setFormData(prev => ({ ...prev, location: val }))}>
            <SelectTrigger className="bg-white/50 border-white/30 h-9 text-sm">
              <SelectValue placeholder="Select location..." />
            </SelectTrigger>
            <SelectContent>
              {LOCATIONS.map(loc => (
                <SelectItem key={loc.value} value={loc.value}>
                  <div className="flex items-center gap-2">
                    {getLocationIcon(loc.value)}
                    <span>{loc.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Number of Players */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">Number of Players</Label>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-9 w-9 p-0 bg-white/50 border-white/30"
              onClick={() => setFormData(prev => ({ ...prev, players: Math.max(1, prev.players - 1) }))}
            >
              -
            </Button>
            <div className="flex-1 text-center text-sm font-medium bg-white/50 rounded-lg border border-white/30 h-9 flex items-center justify-center">
              <FiUsers className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
              {formData.players} {formData.players === 1 ? 'player' : 'players'}
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-9 w-9 p-0 bg-white/50 border-white/30"
              onClick={() => setFormData(prev => ({ ...prev, players: Math.min(20, prev.players + 1) }))}
            >
              +
            </Button>
          </div>
        </div>

        {/* Age Range */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">Age Range</Label>
          <Select value={formData.ageRange} onValueChange={(val) => setFormData(prev => ({ ...prev, ageRange: val }))}>
            <SelectTrigger className="bg-white/50 border-white/30 h-9 text-sm">
              <SelectValue placeholder="Select age range..." />
            </SelectTrigger>
            <SelectContent>
              {AGE_RANGES.map(age => (
                <SelectItem key={age.value} value={age.value}>{age.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Game Type */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">Game Type Preference</Label>
          <div className="flex gap-2">
            {['Storytelling', 'Drawing', 'Both'].map(t => (
              <button
                key={t}
                onClick={() => setFormData(prev => ({ ...prev, gameType: t.toLowerCase() }))}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 border",
                  formData.gameType === t.toLowerCase()
                    ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20"
                    : "bg-white/50 text-muted-foreground border-white/30 hover:border-primary/40 hover:text-foreground"
                )}
              >
                {t === 'Storytelling' && <GiBookmarklet className="w-3.5 h-3.5" />}
                {t === 'Drawing' && <GiPencilBrush className="w-3.5 h-3.5" />}
                {t === 'Both' && <GiDiceSixFacesTwo className="w-3.5 h-3.5" />}
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Materials */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">Available Materials</Label>
          <div className="grid grid-cols-2 gap-1.5">
            {MATERIAL_OPTIONS.map(mat => (
              <button
                key={mat.value}
                onClick={() => toggleMaterial(mat.value)}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 border",
                  formData.materials.includes(mat.value)
                    ? "bg-primary/10 text-primary border-primary/30"
                    : "bg-white/40 text-muted-foreground border-white/20 hover:border-primary/20"
                )}
              >
                {getMaterialIcon(mat.value)}
                {mat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Duration */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">Session Duration</Label>
          <div className="flex gap-2">
            {DURATION_OPTIONS.map(d => (
              <button
                key={d.value}
                onClick={() => setFormData(prev => ({ ...prev, duration: d.value }))}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-xs font-medium transition-all duration-200 border",
                  formData.duration === d.value
                    ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20"
                    : "bg-white/50 text-muted-foreground border-white/30 hover:border-primary/40 hover:text-foreground"
                )}
              >
                <GiSandsOfTime className="w-3 h-3" />
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <Button
          onClick={onGenerate}
          disabled={loading}
          className="w-full h-11 text-sm font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300"
        >
          {loading ? (
            <>
              <FiLoader className="w-4 h-4 mr-2 animate-spin" />
              Shuffling the game deck...
            </>
          ) : (
            <>
              <GiDiceSixFacesTwo className="w-4 h-4 mr-2" />
              Generate Game Ideas
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}

function GameCard({
  game,
  onSelect,
  isFavorited,
  onToggleFavorite,
}: {
  game: Game
  onSelect: () => void
  isFavorited: boolean
  onToggleFavorite: () => void
}) {
  return (
    <Card className="bg-white/60 backdrop-blur-md border border-white/30 shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer group">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle className="font-serif text-base leading-tight group-hover:text-primary transition-colors">{game.name ?? 'Untitled'}</CardTitle>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onToggleFavorite() }}
            className={cn(
              "ml-2 p-1.5 rounded-lg transition-all duration-200",
              isFavorited
                ? "text-red-500 bg-red-50 hover:bg-red-100"
                : "text-muted-foreground hover:text-red-400 hover:bg-red-50/50"
            )}
          >
            <FiBookmark className={cn("w-4 h-4", isFavorited && "fill-current")} />
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-1">
          <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0 h-5 border", getTypeColor(game.type ?? ''))}>
            {(game.type ?? 'storytelling') === 'drawing' ? (
              <GiPencilBrush className="w-2.5 h-2.5 mr-0.5" />
            ) : (
              <GiBookmarklet className="w-2.5 h-2.5 mr-0.5" />
            )}
            {game.type ?? 'storytelling'}
          </Badge>
          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 bg-blue-50 text-blue-600 border-blue-200">
            <FiUsers className="w-2.5 h-2.5 mr-0.5" />
            {game.playerCount ?? 'Any'}
          </Badge>
          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 bg-purple-50 text-purple-600 border-purple-200">
            <FiClock className="w-2.5 h-2.5 mr-0.5" />
            {game.estimatedTime ?? '?'}
          </Badge>
          <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0 h-5 border", getDifficultyColor(game.difficulty ?? 'medium'))}>
            {game.difficulty ?? 'medium'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-1 pb-3">
        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{game.description ?? ''}</p>
      </CardContent>
      <CardFooter className="pt-0 pb-3 px-6">
        <Button variant="ghost" size="sm" className="text-xs text-primary hover:text-primary hover:bg-primary/5 p-0 h-auto" onClick={onSelect}>
          View details <FiChevronDown className="w-3 h-3 ml-1" />
        </Button>
      </CardFooter>
    </Card>
  )
}

function GameDetailDialog({
  game,
  open,
  onClose,
  isFavorited,
  onToggleFavorite,
}: {
  game: Game | null
  open: boolean
  onClose: () => void
  isFavorited: boolean
  onToggleFavorite: () => void
}) {
  if (!game) return null

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden bg-white/90 backdrop-blur-xl border border-white/30">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="font-serif text-xl">{game.name ?? 'Untitled Game'}</DialogTitle>
              <DialogDescription className="mt-1">{game.description ?? ''}</DialogDescription>
            </div>
            <button
              onClick={onToggleFavorite}
              className={cn(
                "p-2 rounded-lg transition-all duration-200",
                isFavorited
                  ? "text-red-500 bg-red-50 hover:bg-red-100"
                  : "text-muted-foreground hover:text-red-400 hover:bg-red-50/50"
              )}
            >
              <FiBookmark className={cn("w-5 h-5", isFavorited && "fill-current")} />
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            <Badge variant="outline" className={cn("text-xs border", getTypeColor(game.type ?? ''))}>
              {(game.type ?? '') === 'drawing' ? <GiPencilBrush className="w-3 h-3 mr-1" /> : <GiBookmarklet className="w-3 h-3 mr-1" />}
              {game.type ?? 'storytelling'}
            </Badge>
            <Badge variant="outline" className="text-xs bg-blue-50 text-blue-600 border-blue-200">
              <FiUsers className="w-3 h-3 mr-1" />{game.playerCount ?? 'Any'}
            </Badge>
            <Badge variant="outline" className="text-xs bg-purple-50 text-purple-600 border-purple-200">
              <FiClock className="w-3 h-3 mr-1" />{game.estimatedTime ?? '?'}
            </Badge>
            <Badge variant="outline" className={cn("text-xs border", getDifficultyColor(game.difficulty ?? 'medium'))}>
              <FiStar className="w-3 h-3 mr-1" />{game.difficulty ?? 'medium'}
            </Badge>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[55vh] pr-4">
          <Tabs defaultValue="rules" className="mt-4">
            <TabsList className="bg-white/50 border border-white/30">
              <TabsTrigger value="rules" className="text-xs">Rules</TabsTrigger>
              <TabsTrigger value="setup" className="text-xs">Setup</TabsTrigger>
              <TabsTrigger value="materials" className="text-xs">Materials</TabsTrigger>
              <TabsTrigger value="variations" className="text-xs">Variations</TabsTrigger>
            </TabsList>

            <TabsContent value="rules" className="mt-3">
              <div className="space-y-2">
                {Array.isArray(game.rules) && game.rules.length > 0 ? (
                  game.rules.map((rule, i) => (
                    <div key={i} className="flex gap-3 items-start bg-white/40 rounded-lg p-3 border border-white/20">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">{i + 1}</span>
                      <p className="text-sm text-foreground">{rule ?? ''}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No specific rules listed.</p>
                )}
              </div>
            </TabsContent>

            <TabsContent value="setup" className="mt-3">
              <div className="space-y-2">
                {Array.isArray(game.setupSteps) && game.setupSteps.length > 0 ? (
                  game.setupSteps.map((step, i) => (
                    <div key={i} className="flex gap-3 items-start bg-white/40 rounded-lg p-3 border border-white/20">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold flex items-center justify-center">{i + 1}</span>
                      <p className="text-sm text-foreground">{step ?? ''}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No setup steps listed.</p>
                )}
              </div>
            </TabsContent>

            <TabsContent value="materials" className="mt-3">
              <div className="flex flex-wrap gap-2">
                {Array.isArray(game.materials) && game.materials.length > 0 ? (
                  game.materials.map((mat, i) => (
                    <Badge key={i} variant="outline" className="text-sm px-3 py-1.5 bg-white/50 border-white/30">
                      <GiCheckMark className="w-3 h-3 mr-1.5 text-emerald-500" />
                      {mat ?? ''}
                    </Badge>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No materials needed.</p>
                )}
              </div>
            </TabsContent>

            <TabsContent value="variations" className="mt-3">
              <div className="space-y-3">
                {Array.isArray(game.variations) && game.variations.length > 0 ? (
                  game.variations.map((v, i) => (
                    <Card key={i} className="bg-white/40 border-white/20">
                      <CardContent className="p-3">
                        <h4 className="font-semibold text-sm text-foreground mb-1">{v?.name ?? 'Variation'}</h4>
                        <p className="text-xs text-muted-foreground">{v?.description ?? ''}</p>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No variations listed.</p>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

function ChatPanel({
  chatOpen,
  setChatOpen,
  chatMessages,
  chatInput,
  setChatInput,
  onSendChat,
  chatLoading,
}: {
  chatOpen: boolean
  setChatOpen: (v: boolean) => void
  chatMessages: ChatMessage[]
  chatInput: string
  setChatInput: (v: string) => void
  onSendChat: () => void
  chatLoading: boolean
}) {
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  if (!chatOpen) {
    return (
      <button
        onClick={() => setChatOpen(true)}
        className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 hover:scale-110 transition-all duration-300 flex items-center justify-center"
      >
        <FiMessageCircle className="w-5 h-5" />
      </button>
    )
  }

  return (
    <div className="fixed bottom-6 right-6 z-40 w-80 h-96 flex flex-col bg-white/90 backdrop-blur-xl border border-white/30 rounded-2xl shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/20 bg-white/50">
        <div className="flex items-center gap-2">
          <FiMessageCircle className="w-4 h-4 text-primary" />
          <span className="text-sm font-semibold text-foreground">Follow-up Chat</span>
        </div>
        <button onClick={() => setChatOpen(false)} className="p-1 rounded-md hover:bg-muted transition-colors">
          <FiX className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-3 py-2">
        <div className="space-y-3">
          {chatMessages.length === 0 && (
            <div className="text-center py-8">
              <FiMessageCircle className="w-8 h-8 mx-auto text-muted-foreground/40 mb-2" />
              <p className="text-xs text-muted-foreground">Ask for more ideas, variations, or adjustments...</p>
            </div>
          )}
          {chatMessages.map((msg, i) => (
            <div key={i} className={cn("flex", msg.role === 'user' ? 'justify-end' : 'justify-start')}>
              <div className={cn(
                "max-w-[85%] px-3 py-2 rounded-xl text-xs",
                msg.role === 'user'
                  ? "bg-primary text-primary-foreground rounded-br-sm"
                  : "bg-white/60 text-foreground border border-white/20 rounded-bl-sm"
              )}>
                {msg.content}
                {msg.role === 'assistant' && Array.isArray(msg.games) && msg.games.length > 0 && (
                  <div className="mt-1 text-[10px] text-primary font-medium">
                    +{msg.games.length} new game{msg.games.length > 1 ? 's' : ''} added
                  </div>
                )}
              </div>
            </div>
          ))}
          {chatLoading && (
            <div className="flex justify-start">
              <div className="bg-white/60 border border-white/20 rounded-xl rounded-bl-sm px-3 py-2">
                <FiLoader className="w-3 h-3 animate-spin text-primary" />
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="px-3 py-2 border-t border-white/20 bg-white/50">
        <div className="flex gap-2">
          <Input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSendChat() } }}
            placeholder="Ask for more ideas..."
            className="text-xs h-8 bg-white/50 border-white/30"
            disabled={chatLoading}
          />
          <Button
            size="sm"
            className="h-8 w-8 p-0 flex-shrink-0"
            onClick={onSendChat}
            disabled={chatLoading || !chatInput.trim()}
          >
            <FiSend className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}

function FavoritesView({
  favorites,
  onRemoveFavorite,
  onSelectGame,
}: {
  favorites: Game[]
  onRemoveFavorite: (name: string) => void
  onSelectGame: (game: Game) => void
}) {
  const [filterType, setFilterType] = useState<string>('all')

  const filteredFavorites = favorites.filter(g => {
    if (filterType === 'all') return true
    return (g.type ?? '') === filterType
  })

  if (favorites.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center max-w-sm">
          <FiHeart className="w-16 h-16 mx-auto text-muted-foreground/20 mb-4" />
          <h2 className="font-serif text-xl font-semibold text-foreground mb-2">No favorites yet</h2>
          <p className="text-sm text-muted-foreground">Go generate some fun games and bookmark the ones you love!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-serif text-2xl font-bold text-foreground">Your Favorites</h2>
            <p className="text-sm text-muted-foreground mt-1">{favorites.length} saved game{favorites.length !== 1 ? 's' : ''}</p>
          </div>
          <div className="flex items-center gap-2">
            <FiFilter className="w-4 h-4 text-muted-foreground" />
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-36 bg-white/50 border-white/30 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="storytelling">Storytelling</SelectItem>
                <SelectItem value="drawing">Drawing</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFavorites.map((game, i) => (
            <Card key={`${game.name ?? ''}-${i}`} className="bg-white/60 backdrop-blur-md border border-white/30 shadow-md hover:shadow-xl transition-all duration-300">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="font-serif text-base leading-tight">{game.name ?? 'Untitled'}</CardTitle>
                  <button
                    onClick={() => onRemoveFavorite(game.name ?? '')}
                    className="p-1.5 rounded-lg text-red-500 bg-red-50 hover:bg-red-100 transition-colors"
                  >
                    <FiTrash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0 h-5 border", getTypeColor(game.type ?? ''))}>
                    {game.type ?? 'storytelling'}
                  </Badge>
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 bg-blue-50 text-blue-600 border-blue-200">
                    <FiUsers className="w-2.5 h-2.5 mr-0.5" />{game.playerCount ?? 'Any'}
                  </Badge>
                  <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0 h-5 border", getDifficultyColor(game.difficulty ?? 'medium'))}>
                    {game.difficulty ?? 'medium'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-1 pb-3">
                <p className="text-xs text-muted-foreground line-clamp-2">{game.description ?? ''}</p>
              </CardContent>
              <CardFooter className="pt-0 pb-3 px-6">
                <Button variant="ghost" size="sm" className="text-xs text-primary hover:text-primary p-0 h-auto" onClick={() => onSelectGame(game)}>
                  View details <FiChevronDown className="w-3 h-3 ml-1" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

function AboutView() {
  return (
    <div className="flex-1 flex items-center justify-center p-6">
      <Card className="max-w-lg bg-white/60 backdrop-blur-md border border-white/30 shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <GiDiceSixFacesTwo className="w-7 h-7 text-primary-foreground" />
            </div>
            <div>
              <CardTitle className="font-serif text-xl">Holiday Game Genie</CardTitle>
              <CardDescription>Your holiday fun companion</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-foreground leading-relaxed">
            Holiday Game Genie helps families and friends discover fun, creative games tailored to their holiday trips. Whether you are lounging at the beach, camping in the wilderness, or stuck at an airport, we have the perfect game for you.
          </p>
          <Separator className="opacity-40" />
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <GiPartyPopper className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Personalized Suggestions</h4>
                <p className="text-xs text-muted-foreground">Games tailored to your location, group size, and available materials.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <GiBookmarklet className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Save Your Favorites</h4>
                <p className="text-xs text-muted-foreground">Bookmark games you love and access them anytime, even offline.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <FiMessageCircle className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Refine with Chat</h4>
                <p className="text-xs text-muted-foreground">Ask follow-up questions to get harder versions, more options, or specific adjustments.</p>
              </div>
            </div>
          </div>
          <Separator className="opacity-40" />
          <div className="bg-white/40 rounded-xl p-3 border border-white/20">
            <div className="flex items-center gap-2 mb-1">
              <FiZap className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-semibold">Powered by AI</span>
            </div>
            <p className="text-xs text-muted-foreground">Game Idea Generator Agent</p>
            <p className="text-[10px] text-muted-foreground/60 mt-0.5 font-mono">ID: {AGENT_ID}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function Page() {
  // Navigation
  const [activeView, setActiveView] = useState('home')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Session
  const [sessionId, setSessionId] = useState('')
  useEffect(() => {
    setSessionId(crypto.randomUUID())
  }, [])

  // Sample data toggle
  const [showSample, setShowSample] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    location: '',
    players: 4,
    ageRange: '',
    gameType: 'both',
    materials: [] as string[],
    duration: 'medium',
  })

  // Games state
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Detail dialog
  const [selectedGame, setSelectedGame] = useState<Game | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  // Favorites
  const [favorites, setFavorites] = useState<Game[]>([])
  useEffect(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setFavorites(parsed)
      }
    } catch { /* ignore */ }
  }, [])

  const saveFavorites = useCallback((newFavs: Game[]) => {
    setFavorites(newFavs)
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavs))
    } catch { /* ignore */ }
  }, [])

  const toggleFavorite = useCallback((game: Game) => {
    setFavorites(prev => {
      const exists = prev.some(f => f.name === game.name)
      const next = exists ? prev.filter(f => f.name !== game.name) : [...prev, game]
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next))
      } catch { /* ignore */ }
      return next
    })
  }, [])

  const removeFavorite = useCallback((name: string) => {
    setFavorites(prev => {
      const next = prev.filter(f => (f.name ?? '') !== name)
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next))
      } catch { /* ignore */ }
      return next
    })
  }, [])

  const isFavorited = useCallback((game: Game) => {
    return favorites.some(f => f.name === game.name)
  }, [favorites])

  // Chat state
  const [chatOpen, setChatOpen] = useState(false)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)

  // Generate games
  const handleGenerate = async () => {
    if (showSample) {
      setGames(SAMPLE_GAMES)
      return
    }

    setLoading(true)
    setError(null)
    setActiveAgentId(AGENT_ID)

    const locationLabel = LOCATIONS.find(l => l.value === formData.location)?.label ?? formData.location ?? 'anywhere'
    const ageLabel = AGE_RANGES.find(a => a.value === formData.ageRange)?.label ?? formData.ageRange ?? 'mixed ages'
    const materialLabels = formData.materials.map(m => MATERIAL_OPTIONS.find(mo => mo.value === m)?.label ?? m)
    const durationLabel = DURATION_OPTIONS.find(d => d.value === formData.duration)?.label ?? formData.duration ?? 'medium'

    const message = `Generate 3-5 creative game ideas for our holiday trip.
Context:
- Location: ${locationLabel}
- Players: ${formData.players}
- Age Range: ${ageLabel}
- Game Type: ${formData.gameType}
- Available Materials: ${materialLabels.length > 0 ? materialLabels.join(', ') : 'Any'}
- Session Duration: ${durationLabel}

Please provide games that are fun, family-friendly, and suited to our context.`

    try {
      const result = await callAIAgent(message, AGENT_ID, { session_id: sessionId })
      const parsedGames = parseGamesFromResult(result)
      if (parsedGames.length > 0) {
        setGames(parsedGames)
      } else {
        setError('No games were generated. Please try adjusting your preferences and try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  // Chat send
  const handleSendChat = async () => {
    const msg = chatInput.trim()
    if (!msg) return
    if (showSample) {
      setChatMessages(prev => [...prev, { role: 'user', content: msg }, { role: 'assistant', content: 'Here are some more game ideas based on the sample data!', games: SAMPLE_GAMES.slice(0, 2) }])
      setGames(prev => [...prev, ...SAMPLE_GAMES.slice(0, 2)])
      setChatInput('')
      return
    }

    setChatInput('')
    setChatMessages(prev => [...prev, { role: 'user', content: msg }])
    setChatLoading(true)
    setActiveAgentId(AGENT_ID)

    try {
      const result = await callAIAgent(msg, AGENT_ID, { session_id: sessionId })
      const parsedGames = parseGamesFromResult(result)
      const responseText = result?.response?.message ?? result?.response?.result?.text ?? 'Here are some updated game ideas!'
      setChatMessages(prev => [...prev, { role: 'assistant', content: typeof responseText === 'string' ? responseText : 'Here are some updated game ideas!', games: parsedGames }])
      if (parsedGames.length > 0) {
        setGames(prev => [...prev, ...parsedGames])
      }
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' }])
    } finally {
      setChatLoading(false)
      setActiveAgentId(null)
    }
  }

  // Sample data effect
  useEffect(() => {
    if (showSample) {
      setGames(SAMPLE_GAMES)
      setFormData({
        location: 'beach',
        players: 5,
        ageRange: 'mixed-family',
        gameType: 'both',
        materials: ['paper', 'pens-markers'],
        duration: 'medium',
      })
    } else {
      setGames([])
      setFormData({
        location: '',
        players: 4,
        ageRange: '',
        gameType: 'both',
        materials: [],
        duration: 'medium',
      })
    }
  }, [showSample])

  const displayedGames = games

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, hsl(30, 50%, 97%) 0%, hsl(20, 45%, 95%) 35%, hsl(40, 40%, 96%) 70%, hsl(15, 35%, 97%) 100%)' }}>
        {/* Sidebar */}
        <SidebarNav
          activeView={activeView}
          setActiveView={setActiveView}
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
          favoritesCount={favorites.length}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Top Bar */}
          <header className="flex items-center justify-between px-6 py-3 border-b border-border/30 bg-white/30 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <button
                className="md:hidden p-1.5 rounded-lg hover:bg-muted transition-colors"
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              >
                <FiMenu className="w-5 h-5" />
              </button>
              <h2 className="font-serif text-lg font-semibold text-foreground">
                {activeView === 'home' && 'Game Generator'}
                {activeView === 'favorites' && 'Favorites'}
                {activeView === 'about' && 'About'}
              </h2>
              {activeAgentId && (
                <Badge variant="outline" className="text-[10px] bg-primary/5 border-primary/20 text-primary animate-pulse">
                  <FiLoader className="w-2.5 h-2.5 mr-1 animate-spin" /> Agent working...
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              <Switch
                id="sample-toggle"
                checked={showSample}
                onCheckedChange={setShowSample}
              />
            </div>
          </header>

          {/* Views */}
          {activeView === 'home' && (
            <div className="flex-1 flex overflow-hidden">
              {/* Left Column - Form */}
              <div className="w-80 lg:w-96 flex-shrink-0 p-4 overflow-y-auto border-r border-border/20">
                <TripContextForm
                  formData={formData}
                  setFormData={setFormData}
                  onGenerate={handleGenerate}
                  loading={loading}
                />
              </div>

              {/* Right Column - Results */}
              <div className="flex-1 p-4 overflow-y-auto">
                {/* Error State */}
                {error && (
                  <Card className="bg-red-50/60 backdrop-blur-md border border-red-200/30 shadow-md mb-4">
                    <CardContent className="flex items-center gap-3 py-4">
                      <FiAlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-red-700 font-medium">Generation Failed</p>
                        <p className="text-xs text-red-600/70 mt-0.5">{error}</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-red-200 text-red-600 hover:bg-red-100"
                        onClick={handleGenerate}
                      >
                        <FiRefreshCw className="w-3 h-3 mr-1.5" /> Retry
                      </Button>
                    </CardContent>
                  </Card>
                )}

                {/* Loading State */}
                {loading && (
                  <div className="flex flex-col items-center justify-center py-20">
                    <div className="relative">
                      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center animate-pulse">
                        <GiDiceSixFacesTwo className="w-8 h-8 text-primary animate-bounce" />
                      </div>
                    </div>
                    <p className="text-sm font-medium text-foreground mt-4">Shuffling the game deck...</p>
                    <p className="text-xs text-muted-foreground mt-1">Generating creative game ideas for your trip</p>
                  </div>
                )}

                {/* Empty State */}
                {!loading && displayedGames.length === 0 && !error && (
                  <div className="flex flex-col items-center justify-center py-20">
                    <div className="w-20 h-20 rounded-2xl bg-white/50 backdrop-blur-sm border border-white/30 flex items-center justify-center mb-4">
                      <GiDiceSixFacesTwo className="w-10 h-10 text-muted-foreground/30" />
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-foreground mb-1">Ready to discover fun games?</h3>
                    <p className="text-sm text-muted-foreground text-center max-w-sm">
                      Fill in your trip details on the left and click Generate Game Ideas to get personalized game suggestions.
                    </p>
                  </div>
                )}

                {/* Results Grid */}
                {!loading && displayedGames.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-serif text-lg font-semibold text-foreground">Game Ideas</h3>
                        <p className="text-xs text-muted-foreground">{displayedGames.length} game{displayedGames.length !== 1 ? 's' : ''} generated</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="bg-white/50 border-white/30 text-xs"
                        onClick={handleGenerate}
                        disabled={loading}
                      >
                        <FiRefreshCw className="w-3 h-3 mr-1.5" /> Regenerate
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {displayedGames.map((game, i) => (
                        <GameCard
                          key={`${game.name ?? ''}-${i}`}
                          game={game}
                          onSelect={() => { setSelectedGame(game); setDetailOpen(true) }}
                          isFavorited={isFavorited(game)}
                          onToggleFavorite={() => toggleFavorite(game)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeView === 'favorites' && (
            <FavoritesView
              favorites={favorites}
              onRemoveFavorite={removeFavorite}
              onSelectGame={(game) => { setSelectedGame(game); setDetailOpen(true) }}
            />
          )}

          {activeView === 'about' && <AboutView />}
        </div>

        {/* Game Detail Dialog */}
        <GameDetailDialog
          game={selectedGame}
          open={detailOpen}
          onClose={() => setDetailOpen(false)}
          isFavorited={selectedGame ? isFavorited(selectedGame) : false}
          onToggleFavorite={() => { if (selectedGame) toggleFavorite(selectedGame) }}
        />

        {/* Chat Panel (Home view only) */}
        {activeView === 'home' && (
          <ChatPanel
            chatOpen={chatOpen}
            setChatOpen={setChatOpen}
            chatMessages={chatMessages}
            chatInput={chatInput}
            setChatInput={setChatInput}
            onSendChat={handleSendChat}
            chatLoading={chatLoading}
          />
        )}
      </div>
    </ErrorBoundary>
  )
}
