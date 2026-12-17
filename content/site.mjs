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
    detail: 'Lyapunov exponents describe how fast tangent vectors grow or shrink along an orbit. Vectors with different growth rates can point in nearly the same direction. In my work on Banach space cocycles, I use finite-time estimates to bound the angles between the corresponding subspaces.',
    reference: ['Banach space cocycles', '/papers/#effective-met']
  },
  {
    id: 'random-dynamics', title: 'Random dynamical systems',
    detail: 'One system I study consists of two coupled copies of the standard map with a small random kick at each step. How far apart are the two largest Lyapunov exponents when the noise is very weak?',
    reference: ['standard map', '/projects/#standard-map']
  },
  {
    id: 'rigorous-computation', title: 'Rigorous computation',
    detail: 'For a delay equation, the state is a whole segment of a solution. In DelayMaps.jl, I approximate that segment by a polynomial. A rigorous error bound has to account for both the polynomial approximation and the rounding errors in the arithmetic.',
    reference: ['DelayMaps.jl', '/projects/#delay-maps']
  }
];

// Optional fields include venue, summary, abstract, arxiv, url and bibtex.
export const papers = [
  {
    id: 'effective-met',
    title: 'Effective Multiplicative Ergodic Theorems for Banach Space Cocycles',
    authors: ['Adam Zaidan'],
    year: 2026,
    venue: 'Preprint',
    arxiv: 'https://arxiv.org/abs/2610.31921',
    summary: 'I use finite-time volume growth to bound the angles between Oseledets subspaces in Banach spaces. One application is to random transfer operators acting on functions of bounded variation.'
  }
];

export const projects = [
  {
    id: 'delay-maps', title: 'DelayMaps.jl',
    detail: 'I wrote this Julia package to compute equilibria and invariant circles of compact delay maps and study their stability. I began the project with Jason Mireles-James at Florida Atlantic University.',
    link: ['Source code on GitHub', 'https://github.com/adamkzaidan/DelayMaps.jl']
  },
  {
    id: 'quadrature', title: 'Gauss–Legendre quadrature',
    detail: 'At Florida Atlantic University, I worked under Vincent Naudot on computing the nodes and weights of Gauss–Legendre quadrature rules to arbitrary precision, with rigorous error bounds.'
  },
  {
    id: 'standard-map', title: 'The standard map',
    detail: 'The standard map describes a rotor kicked at regular intervals. The kick strength K controls the change in momentum. The new momentum determines how far the rotor turns before the next kick. Both coordinates are taken modulo 2π.',
    link: ['Interactive phase portrait', '/#standard-map']
  }
];

export const activities = [
  {
    title: 'Teaching and mentorship',
    items: [
      {date: 'Fall 2025, Spring 2026', title: 'Multivariable Calculus (MATH 2551)', detail: 'Teaching assistant, Georgia Tech'},
      {date: 'Fall 2025', title: 'Introduction to Dynamical Systems', detail: 'Mentor, Georgia Tech', link: ['Directed Reading Program', 'https://sites.gatech.edu/gtatgt/sample-page/directed-reading-program/']},
      {date: '2022–2024', title: 'Calculus I and II', detail: 'Learning assistant, Florida Atlantic University'}
    ]
  },
  {
    title: 'Presentations',
    items: [
      {date: 'April 2024', title: 'A Parameterization Method of Unstable Manifolds for DDEs', link: ['Poster (PDF)', 'https://sites.gatech.edu/adamzaidan/files/2024/10/ParamMethodPoster.pdf']},
      {date: 'March 2024', title: 'Parameterization Methods for Delay Maps', link: ['Slides (PDF)', 'https://sites.gatech.edu/adamzaidan/files/2024/10/ParamMethodPresentation.pdf']}
    ]
  }
];
