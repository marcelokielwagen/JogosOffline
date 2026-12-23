param($pasta)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
[void][Windows.Storage.Streams.DataReader,Windows.Storage.Streams,ContentType=WindowsRuntime]
$as=([System.WindowsRuntimeSystemExtensions].GetMethods()|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0]
function Esp($op,$t){$k=$as.MakeGenericMethod($t).Invoke($null,@($op));$k.Wait();$k.Result}
$sy=New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$fr=@{socorro=@('Socorro!');page=@(('Ai, pag'+[char]0xE9+'!'));maes=@(('Eu n'+[char]0xE3+'o tenho m'+[char]0xE3+'es!'));ele=@(('Faz o '+[char]0xE9+'le!'));cocada=@('Olha! A cocada!')}
foreach($v in [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices|?{$_.Language -eq 'pt-BR'}){
 $sy.Voice=$v; $n=($v.DisplayName -split ' ')[1]
 foreach($k in $fr.Keys){
  $x="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='pt-BR'><prosody rate='-8%' volume='x-loud'>$($fr[$k][0])</prosody></speak>"
  $st=Esp ($sy.SynthesizeSsmlToStreamAsync($x)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $rd=New-Object Windows.Storage.Streams.DataReader($st.GetInputStreamAt(0)); [void](Esp ($rd.LoadAsync([uint32]$st.Size)) ([uint32]))
  $b=New-Object byte[] $st.Size; $rd.ReadBytes($b); [IO.File]::WriteAllBytes("$pasta\$n-$k.wav",$b); "$n-$k $($st.Size)"
 }}
