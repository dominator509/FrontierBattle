extends VBoxContainer

signal trade_requested(action: String, item: String)

const Campaign = preload("res://src/runtime/LocalCampaignOpening.gd")
const Shop = preload("res://src/runtime/CampaignShop.gd")

var _balance: Label
var _stall: VBoxContainer
var _notice: Label
var _rows: Dictionary = {}

func _ready() -> void:
	_balance = Label.new()
	_balance.name = "CampaignCreditBalance"
	add_child(_balance)
	_stall = VBoxContainer.new()
	add_child(_stall)
	var heading := Label.new()
	heading.text = "Canal provisioner"
	_stall.add_child(heading)
	for item in Shop.OFFERS:
		var details := Label.new()
		_stall.add_child(details)
		var actions := HBoxContainer.new()
		_stall.add_child(actions)
		var offer: Dictionary = Shop.OFFERS[item]
		var buy := _trade_button(actions, "Buy for %d" % offer["buy"], "buy", item)
		var sell := _trade_button(actions, "Sell for %d" % offer["sell"], "sell", item)
		_rows[item] = {"details": details, "buy": buy, "sell": sell}
	_notice = Label.new()
	_notice.name = "CampaignShopNotice"
	_notice.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_notice.hide()
	_stall.add_child(_notice)

func show_shop(campaign: Campaign, checkpoint: Dictionary) -> void:
	_notice.hide()
	visible = checkpoint["conflict"].get("returned", false) and checkpoint["encounter"].get("status") != "active"
	if not visible:
		return
	var credits := Campaign.credit_balance(checkpoint)
	_balance.text = "Credits  %d" % credits
	_stall.visible = campaign.at_canal_shop(checkpoint)
	if not _stall.visible:
		return
	var materials := Campaign.material_counts(checkpoint)
	for item in _rows:
		var row: Dictionary = _rows[item]
		var stock := Shop.stock(checkpoint["shop_trades"], item)
		row["details"].text = "%s · Pack %d · Stock %d" % [Shop.OFFERS[item]["name"], materials[item], stock]
		row["buy"].disabled = stock == 0 or credits < Shop.OFFERS[item]["buy"] or checkpoint["shop_trades"][item]["buy"] >= Shop.MAX_COUNT
		row["sell"].disabled = materials[item] == 0 or checkpoint["shop_trades"][item]["sell"] >= Shop.MAX_COUNT

func show_notice(message: String) -> void:
	_notice.text = message
	_notice.show()

func _trade_button(parent: HBoxContainer, caption: String, action: String, item: String) -> Button:
	var button := Button.new()
	button.name = "CampaignShop_%s_%s" % [action, item]
	button.text = caption
	button.custom_minimum_size.y = 44
	button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	button.pressed.connect(func(): trade_requested.emit(action, item))
	parent.add_child(button)
	return button
