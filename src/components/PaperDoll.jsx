export function PaperDoll({ color, layers, eager = false }) {
  const loading = eager ? "eager" : "lazy";
  return <>
    <span className="rob-body" style={{backgroundColor:color}} />
    <img alt="" src="/media/ui/paperdoll-paperdoll.png" loading={loading} />
    {layers.map(id =>
      <img key={id} alt="" src={"/media/ui/paper-"+id+".png"} loading={loading} />
    )}
  </>;
}
