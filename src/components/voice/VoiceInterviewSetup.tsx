import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  Sparkles,
  Briefcase,
  Building2,
  CheckCircle2,
  AlertTriangle,
  History,
  ShieldCheck,
  Cpu,
  Layers,
  Users,
  Compass,
  ArrowRight,
  HelpCircle,
  Play,
  RotateCcw,
  Info
} from 'lucide-react';
import {
  InterviewSetupConfig,
  InterviewType,
  ExperienceLevel,
  InterviewDifficulty,
  AudioPermissionStatus
} from '../../types/voiceInterview';
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  testMicrophoneAccess,
  speakQuestion,
  isEnvironmentIframe,
  checkMicrophonePermissionWithoutPrompt,
  getCachedMicrophoneStatus,
  stopMediaStream
} from '../../services/voiceInterviewService';

interface VoiceInterviewSetupProps {
  initialConfig?: Partial<InterviewSetupConfig>;
  candidateName?: string;
  onStartInterview: (config: InterviewSetupConfig) => void;
  onViewHistory: () => void;
  savedSessionsCount: number;
}

const INTERVIEW_TYPES: {
  type: InterviewType;
  label: string;
  shortDesc: string;
  icon: React.ComponentType<{ className?: string }>;
  focusAreas: string[];
}[] = [
  {
    type: 'technical',
    label: 'Technical Round',
    shortDesc: 'System architecture, data structures, concurrency, algorithms, and practical debugging.',
    icon: Cpu,
    focusAreas: ['CS Fundamentals', 'Data Structures & Algorithms', 'System Architecture', 'Production Triage']
  },
  {
    type: 'behavioral',
    label: 'Behavioral Round',
    shortDesc: 'STAR-format scenarios: overcoming challenges, team alignment, ownership, and adaptability.',
    icon: Users,
    focusAreas: ['STAR Method', 'Conflict Resolution', 'Ownership & Initiative', 'Learning from Failure']
  },
  {
    type: 'hr',
    label: 'HR & Culture Fit',
    shortDesc: 'Elevator pitch, cultural alignment, career aspirations, and team collaboration.',
    icon: Compass,
    focusAreas: ['Elevator Pitch', 'Company Motivation', 'Strengths & Growth', 'Long-term Goals']
  },
  {
    type: 'managerial',
    label: 'Managerial Round',
    shortDesc: 'Project estimation, architectural trade-offs, technical debt prioritization, and mentorship.',
    icon: Layers,
    focusAreas: ['Scoping & Estimation', 'Tech Debt Tradeoffs', 'Team Mentorship', 'Decision Making']
  },
  {
    type: 'company-specific',
    label: 'Company-Specific',
    shortDesc: 'Tailored to tier-1 enterprise standards (e.g. Amazon Leadership, Google Engineering).',
    icon: Building2,
    focusAreas: ['Leadership Principles', 'Scale & Reliability', 'Customer-First Design', 'Company Culture']
  }
];

const PRESETS: {
  name: string;
  company: string;
  role: string;
  type: InterviewType;
  experience: ExperienceLevel;
  difficulty: InterviewDifficulty;
  questionCount: 5 | 10 | 15;
  skills: string[];
}[] = [
  {
    name: 'Google SDE Technical',
    company: 'Google',
    role: 'Software Development Engineer',
    type: 'technical',
    experience: 'fresher',
    difficulty: 'challenging',
    questionCount: 5,
    skills: ['Data Structures', 'Distributed Systems', 'Algorithms', 'Networking']
  },
  {
    name: 'Amazon Behavioral (LP)',
    company: 'Amazon',
    role: 'Software Development Engineer',
    type: 'behavioral',
    experience: 'fresher',
    difficulty: 'moderate',
    questionCount: 5,
    skills: ['Customer Obsession', 'Ownership', 'Bias for Action', 'Deliver Results']
  },
  {
    name: 'Campus Placement HR',
    company: 'TCS / Infosys / Wipro',
    role: 'Associate Software Engineer',
    type: 'hr',
    experience: 'fresher',
    difficulty: 'easy',
    questionCount: 5,
    skills: ['Communication', 'Teamwork', 'Agile Mindset', 'Adaptability']
  },
  {
    name: 'Frontend Web Specialist',
    company: 'Top Tech Enterprise',
    role: 'Frontend Engineer',
    type: 'technical',
    experience: 'junior',
    difficulty: 'moderate',
    questionCount: 5,
    skills: ['React', 'JavaScript / TypeScript', 'Web Performance', 'DOM Architecture']
  }
];

export const VoiceInterviewSetup: React.FC<VoiceInterviewSetupProps> = ({
  initialConfig,
  candidateName = 'Candidate',
  onStartInterview,
  onViewHistory,
  savedSessionsCount
}) => {
  const [interviewType, setInterviewType] = useState<InterviewType>(initialConfig?.interviewType || 'technical');
  const [targetRole, setTargetRole] = useState(initialConfig?.targetRole || 'Software Development Engineer');
  const [targetCompany, setTargetCompany] = useState(initialConfig?.targetCompany || 'Google');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(initialConfig?.experienceLevel || 'fresher');
  const [difficulty, setDifficulty] = useState<InterviewDifficulty>(initialConfig?.difficulty || 'moderate');
  const [questionCount, setQuestionCount] = useState<5 | 10 | 15>(initialConfig?.questionCount || 5);
  const [jobDescription, setJobDescription] = useState(initialConfig?.jobDescription || '');
  const [skillsInput, setSkillsInput] = useState(initialConfig?.skills?.join(', ') || 'React, TypeScript, Python, Algorithms, System Architecture');

  // Audio permission and hardware verification state
  const [micStatus, setMicStatus] = useState<AudioPermissionStatus>(() => getCachedMicrophoneStatus() || 'prompt');
  const [isTestingMic, setIsTestingMic] = useState(false);
  const [micVolume, setMicVolume] = useState<number>(0);
  const [audioFeedbackMessage, setAudioFeedbackMessage] = useState<string | null>(null);

  const activeStreamRef = useRef<MediaStream | null>(null);
  const activeAudioCtxRef = useRef<AudioContext | null>(null);
  const meterIntervalRef = useRef<any>(null);

  const hasSpeechRec = isSpeechRecognitionSupported();
  const hasSpeechSynth = isSpeechSynthesisSupported();
  const inIframe = isEnvironmentIframe();

  // Passive permission check on component mount (without prompting)
  useEffect(() => {
    const cached = getCachedMicrophoneStatus();
    if (cached) {
      setMicStatus(cached);
    } else {
      checkMicrophonePermissionWithoutPrompt().then((status) => {
        setMicStatus(status);
      });
    }

    return () => {
      if (meterIntervalRef.current) {
        clearInterval(meterIntervalRef.current);
      }
      if (activeStreamRef.current) {
        stopMediaStream(activeStreamRef.current);
        activeStreamRef.current = null;
      }
      if (activeAudioCtxRef.current) {
        try {
          activeAudioCtxRef.current.close();
        } catch (e) {
          // ignore
        }
        activeAudioCtxRef.current = null;
      }
    };
  }, []);

  const cleanupAudioTest = () => {
    if (meterIntervalRef.current) {
      clearInterval(meterIntervalRef.current);
      meterIntervalRef.current = null;
    }
    if (activeStreamRef.current) {
      stopMediaStream(activeStreamRef.current);
      activeStreamRef.current = null;
    }
    if (activeAudioCtxRef.current) {
      try {
        activeAudioCtxRef.current.close();
      } catch (e) {
        // ignore
      }
      activeAudioCtxRef.current = null;
    }
    setIsTestingMic(false);
    setMicVolume(0);
  };

  // Test microphone hardware
  const handleTestMicrophone = async () => {
    cleanupAudioTest();
    setIsTestingMic(true);
    setAudioFeedbackMessage('Testing microphone input and audio permissions...');

    const result = await testMicrophoneAccess();
    setMicStatus(result.status);

    if (result.status === 'granted' && result.stream) {
      activeStreamRef.current = result.stream;
      setAudioFeedbackMessage('Microphone access verified! Audio levels active.');

      // Setup quick AudioContext meter
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const audioCtx = new AudioCtx();
          activeAudioCtxRef.current = audioCtx;
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          const source = audioCtx.createMediaStreamSource(result.stream);
          source.connect(analyser);

          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          let ticks = 0;
          meterIntervalRef.current = setInterval(() => {
            analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              sum += dataArray[i];
            }
            const avg = Math.min(100, Math.round((sum / dataArray.length) * 1.5));
            setMicVolume(avg);
            ticks++;
            if (ticks > 25) {
              cleanupAudioTest();
              setAudioFeedbackMessage('Microphone test complete! Audio levels detected successfully.');
            }
          }, 100);
        } else {
          setTimeout(() => {
            cleanupAudioTest();
          }, 2000);
        }
      } catch (e) {
        cleanupAudioTest();
      }
    } else {
      setAudioFeedbackMessage(result.error || 'Microphone unavailable. You can still type your answers.');
      setIsTestingMic(false);
    }
  };

  // Test speaker voice playback
  const handleTestSpeaker = () => {
    if (!hasSpeechSynth) {
      setAudioFeedbackMessage('Web Speech Synthesis is not supported in this browser.');
      return;
    }
    setAudioFeedbackMessage('Testing interviewer speaker voice...');
    speakQuestion('Hello, this is your PlaceMentor interviewer audio test. Your sound output is configured correctly.', {
      onEnd: () => {
        setAudioFeedbackMessage('Speaker test complete! Voice synthesis is working smoothly.');
      },
      onError: (err) => {
        setAudioFeedbackMessage('Speaker test error: ' + (err?.message || 'Check browser permissions'));
      }
    });
  };

  const handleApplyPreset = (preset: typeof PRESETS[0]) => {
    setInterviewType(preset.type);
    setTargetRole(preset.role);
    setTargetCompany(preset.company);
    setExperienceLevel(preset.experience);
    setDifficulty(preset.difficulty);
    setQuestionCount(preset.questionCount);
    setSkillsInput(preset.skills.join(', '));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const skillsArray = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const config: InterviewSetupConfig = {
      interviewType,
      targetRole: targetRole.trim() || 'Software Engineer',
      targetCompany: targetCompany.trim() || 'Enterprise Tech',
      experienceLevel,
      difficulty,
      questionCount,
      jobDescription: jobDescription.trim() || undefined,
      skills: skillsArray.length > 0 ? skillsArray : undefined
    };

    onStartInterview(config);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute top-0 right-0 translate-x-12 -translate-y-12 w-64 h-64 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-sm border border-white/20 flex items-center gap-1.5">
                <Mic className="w-3.5 h-3.5 text-blue-300" />
                Voice Interview Simulator
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                PRO Real-Time Engine
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Simulate Live Campus & Tech Interviews
            </h1>
            <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed">
              Experience authentic, spoken questions tailored to your target company and role. Speak aloud with speech recognition, tackle spontaneous follow-ups, and get a verified performance audit.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            {savedSessionsCount > 0 && (
              <button
                type="button"
                onClick={onViewHistory}
                className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 backdrop-blur-xs cursor-pointer"
              >
                <History className="w-4 h-4 text-blue-200" />
                <span>Session History ({savedSessionsCount})</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Preset Fast Starts */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Quick Presets
          </h3>
          <span className="text-[11px] text-slate-400">Click any preset to auto-populate configuration</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => handleApplyPreset(p)}
              className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-sm text-left transition-all group cursor-pointer"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  {p.name}
                </span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                  {p.type}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {p.company} • {p.role}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Main Configuration Form */}
      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Step 1: Interview Type Selector */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold">1</span>
                Select Interview Round Type
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Choose the specialized round format to adjust question taxonomy and evaluation criteria
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {INTERVIEW_TYPES.map((t) => {
              const IconComp = t.icon;
              const isSelected = interviewType === t.type;
              return (
                <div
                  key={t.type}
                  onClick={() => setInterviewType(t.type)}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30 ring-2 ring-blue-600/20 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className={`p-2 rounded-lg ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}>
                        <IconComp className="w-4 h-4" />
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.label}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {t.shortDesc}
                    </p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap gap-1">
                    {t.focusAreas.slice(0, 2).map((fa) => (
                      <span key={fa} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {fa}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 2: Role, Company, Experience & Difficulty */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-6">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold">2</span>
              Target Role & Evaluation Scope
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Personalize question depth to match your target company's interview standards
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                Target Role / Job Title
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Software Development Engineer, Frontend Specialist"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                Target Organization / Company
              </label>
              <input
                type="text"
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
                placeholder="e.g. Google, Amazon, Microsoft, TCS, Fintech"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {/* Experience Level */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Experience Tier
              </label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              >
                <option value="fresher">Fresher / Campus Graduate (0-1 yrs)</option>
                <option value="junior">Junior Engineer (1-2 yrs)</option>
                <option value="mid">Mid-Level Engineer (3-5 yrs)</option>
                <option value="senior">Senior Engineer (5+ yrs)</option>
              </select>
            </div>

            {/* Difficulty */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as InterviewDifficulty)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              >
                <option value="easy">Easy / Screening Filter</option>
                <option value="moderate">Moderate / Standard Round</option>
                <option value="challenging">Challenging / Hard Bar</option>
              </select>
            </div>

            {/* Question Count */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Question Count
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[5, 10, 15].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setQuestionCount(count as 5 | 10 | 15)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      questionCount === count
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 ring-1 ring-blue-500'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {count} Qs
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Optional Skills & JD */}
          <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Key Technical Skills (Comma-separated)</span>
                <span className="text-[11px] font-normal text-slate-400">Optional</span>
              </label>
              <input
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="e.g. React, Python, Docker, PostgreSQL, Microservices"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Job Description Excerpt</span>
                <span className="text-[11px] font-normal text-slate-400">Optional</span>
              </label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows={2}
                placeholder="Paste requirements or qualifications to tailor questions even closer to real job postings..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Step 3: Microphone & Audio Hardware Check */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold">3</span>
                Audio Hardware & Browser Capability Check
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Verify microphone permissions and speaker playback before initiating the live session
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            
            {/* Microphone Hardware Diagnostic Card */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`p-2 rounded-lg ${micStatus === 'granted' ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                    <Mic className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      Microphone Hardware
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Physical device input (getUserMedia)
                    </p>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  micStatus === 'granted'
                    ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    : micStatus === 'denied'
                    ? 'bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                    : 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                }`}>
                  {micStatus === 'granted' ? 'Hardware Connected' : micStatus === 'denied' ? 'Hardware Denied' : 'Test Required'}
                </span>
              </div>

              {/* Volume Meter when testing */}
              {isTestingMic && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>Live Input Level</span>
                    <span>{micVolume}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-75"
                      style={{ width: `${micVolume}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleTestMicrophone}
                  disabled={isTestingMic}
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Mic className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>{isTestingMic ? 'Listening (2s)...' : 'Test Microphone Hardware'}</span>
                </button>
              </div>
            </div>

            {/* Speaker & Browser Speech Synthesis Diagnostic Card */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                    <Volume2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      Interviewer Question Audio
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Spoken questions (SpeechSynthesis)
                    </p>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  hasSpeechSynth
                    ? 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                    : 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                }`}>
                  {hasSpeechSynth ? 'Active & Ready' : 'Visual Text Only'}
                </span>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Spoken questions run independently of microphone status.
              </p>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleTestSpeaker}
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>Test Interviewer Voice</span>
                </button>
              </div>
            </div>

          </div>

          {/* Preview Frame Information Banner */}
          {inIframe && (
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  Preview Environment Information
                </span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Browser security policies restrict Google Chrome's Speech-to-Text service inside cross-origin embedded frames. If live speech transcription is blocked, the simulator automatically enables typed answer mode so you can complete the interview and receive full AI evaluation. Spoken interviewer questions operate normally.
                </p>
              </div>
            </div>
          )}

          {audioFeedbackMessage && (
            <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/80 text-xs text-blue-800 dark:text-blue-300 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 text-blue-600 dark:text-blue-400" />
              <span>{audioFeedbackMessage}</span>
            </div>
          )}
        </div>

        {/* Start Interview Action */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-blue-950 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-base font-bold flex items-center justify-center sm:justify-start gap-2">
              <span>Ready for {targetCompany} Interview Simulation?</span>
            </h3>
            <p className="text-xs text-slate-300">
              {questionCount} tailored {interviewType.toUpperCase()} questions • Spoken & typed answer modes • Full performance breakdown
            </p>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold shadow-md hover:shadow-blue-500/25 transition-all flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span>Start Simulated Interview</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

      </form>
    </div>
  );
};
