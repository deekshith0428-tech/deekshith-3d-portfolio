import { SAMPLE } from '../content/profile.js'
export const Sample = ({ children = 'Sample' }) => (SAMPLE ? <span className="tag">{children}</span> : null)
export const Out = () => <svg className="go" width="15" height="15" viewBox="0 0 15 15" aria-hidden="true"><path d="M3 12 12 3M5 3h7v7" fill="none" stroke="currentColor" strokeWidth="2.2" /></svg>
export const Down = () => <svg className="go down" width="15" height="16" viewBox="0 0 15 16" aria-hidden="true"><path d="M7.500 1v9M3 6.500 7.500 11 12 6.500M1 15h13" fill="none" stroke="currentColor" strokeWidth="2.2" /></svg>
// the small line above every project name: (Project 1), (Project 2) …
export const ProjectNumber = ({ i, className = '' }) => <p className={`font-[700] text-red ${className}`}>(Project {i + 1})</p>
