import { makeStyles } from '@material-ui/core';
import { LogoIcon } from './LogoIcon';

const useStyles = makeStyles({
  root: { display: 'flex', alignItems: 'center', gap: 10, color: '#ffffff' },
  title: { fontSize: 17, fontWeight: 700, lineHeight: 1.1, whiteSpace: 'nowrap' },
  subtitle: { fontSize: 11, opacity: 0.7, whiteSpace: 'nowrap' },
});

export const LogoFull = () => {
  const classes = useStyles();
  return (
    <div className={classes.root}>
      <LogoIcon />
      <div>
        <div className={classes.title}>Platform Portal</div>
        <div className={classes.subtitle}>EKS · hml</div>
      </div>
    </div>
  );
};
