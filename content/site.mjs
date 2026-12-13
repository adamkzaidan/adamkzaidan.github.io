export const profile = {
  name: 'Adam Zaidan',
  email: 'adam.zaidan@gatech.edu',
  cv: 'https://c14750.wpmucdn.com/4717/files/2026/01/CV-4.pdf',
  github: 'https://github.com/adamkzaidan',
  orcid: 'https://orcid.org/0009-0000-5932-5553'
};

export const themes = [
  {
    id: 'ergodic-theory', title: 'Smooth ergodic theory',
    question: 'What can we predict about a system over long periods of time?',
    detail: 'Ergodic theory studies the statistical behavior of trajectories. In smooth dynamics, invariant measures describe where orbits spend their time, while Lyapunov exponents measure how quickly nearby trajectories separate or converge.'
  },
  {
    id: 'random-dynamics', title: 'Random dynamical systems',
    question: 'How does randomness change the long-term behavior of a system?',
    detail: 'Random dynamics studies systems whose evolution depends on a sequence of random inputs. One way to study stability in these systems is to track how products of linearized maps amplify or contract small perturbations.'
  },
  {
    id: 'rigorous-computation', title: 'Rigorous computation',
    question: 'When can a numerical calculation support a proof?',
    detail: 'Computer-assisted proofs combine computation with mathematical bounds. In finite- and infinite-dimensional dynamics, these bounds can control both numerical error and the effects of approximating the underlying system.'
  }
];

// Add verified publications or public preprints here. Optional fields are
// venue, abstract, arxiv (an arXiv URL), url (publisher or repository), bibtex.
export const papers = [
  {
    id: 'effective-met',
    title: 'Effective Multiplicative Ergodic Theorems for Banach Space Cocycles',
    authors: ['Adam Zaidan'],
    year: 2026,
    venue: 'Preprint · arXiv:2610.31921',
    arxiv: 'https://arxiv.org/abs/2610.31921'
  }
];

export const projects = [
  {
    id:'delay-maps', type:'Julia · Dynamical systems', title:'DelayMaps.jl',
    summary:'Numerical tools for studying discrete-time models with memory.',
    detail:'I developed a Julia package to compute invariant structures of compact delay maps, including equilibria and invariant circles, and to study their stability. The project began at Florida Atlantic University under Jason Mireles-James.',
    links:[['Source code','https://github.com/adamkzaidan/DelayMaps.jl']]
  },
  {
    id:'quadrature', type:'Numerical analysis', title:'Rigorous Gauss–Legendre quadrature',
    summary:'Computing quadrature rules with rigorous bounds.',
    detail:'In work supervised by Vincent Naudot at Florida Atlantic University, we developed methods for computing Gauss–Legendre quadrature rules at arbitrary precision and validating the computation with rigorous bounds.',
    links:[]
  },
  {
    id:'standard-map', type:'JavaScript · Numerical experiment', title:'The standard map',
    summary:'An interactive phase portrait of an area-preserving map.',
    detail:'Each portrait samples trajectories at a fixed forcing parameter from the same deterministic set of initial conditions. The experiment shows how invariant curves, islands and regions of scattered points can coexist as the parameter changes.',
    links:[['Try the experiment','/#standard-map']]
  }
];

export const activities = [
  {date:'Spring 2026', type:'Teaching', title:'Teaching assistant, Multivariable Calculus', detail:'MATH 2551 · Georgia Tech'},
  {date:'Fall 2025', type:'Teaching', title:'Teaching assistant, Multivariable Calculus', detail:'MATH 2551 · Georgia Tech'},
  {date:'Fall 2025', type:'Mentorship', title:'Introduction to Dynamical Systems', detail:'Directed Reading Program · Georgia Tech', url:'https://sites.gatech.edu/gtatgt/sample-page/directed-reading-program/'},
  {date:'Apr 2024', type:'Poster', title:'A Parameterization Method of Unstable Manifolds for DDEs', detail:'Research presentation', url:'https://sites.gatech.edu/adamzaidan/files/2024/10/ParamMethodPoster.pdf'},
  {date:'Mar 2024', type:'Talk', title:'Parameterization Methods for Delay Maps', detail:'Research presentation', url:'https://sites.gatech.edu/adamzaidan/files/2024/10/ParamMethodPresentation.pdf'},
  {date:'2022–2024', type:'Teaching', title:'Learning assistant, Calculus I and II', detail:'Florida Atlantic University'}
];
