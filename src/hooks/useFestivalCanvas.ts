import { useFireworkShow } from './useFireworkShow';

export function useFestivalCanvas(active: boolean, finale: boolean) {
  const { canvasRef, launch } = useFireworkShow(active, finale ? 'finale' : 'festival');
  return { canvasRef, spawnFirework: launch };
}
