export function PaperDoll({ color, layers }) {
  return <>
    <span className="rob-body" style={{backgroundColor:color}} />
    <img alt="" src="/media/ui/paperdoll-paperdoll.png" loading="lazy" />
    {layers.map(id =>
      <img key={id} alt="" src={"/media/ui/paper-"+id+".png"} loading="lazy" />
    )}
  </>;
}
