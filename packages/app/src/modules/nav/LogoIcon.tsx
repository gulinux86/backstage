import { makeStyles } from '@material-ui/core';

const useStyles = makeStyles({
  svg: { width: 'auto', height: 28 },
});

// The platform's mark: a hexagon (a cluster node) around a path (the golden path).
export const LogoIcon = () => {
  const classes = useStyles();
  return (
    <svg className={classes.svg} viewBox="0 0 32 32" role="img" aria-label="Platform Portal">
      <path
        d="M16 2 28 9v14l-12 7-12-7V9z"
        fill="none"
        stroke="#7df3e1"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M10 21c3-6 9-4 12-10"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
};
